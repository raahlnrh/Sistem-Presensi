package services

import (
	"errors"
	"presensi-api/config"
	"presensi-api/models"
	"strings"
	"time"
)

// =====================
// Existing Functions
// =====================

func GetAllPresensi() ([]models.Presensi, error) {
	var data []models.Presensi
	err := config.DB.Find(&data).Error
	return data, err
}

func GetPresensiByID(id uint) (models.Presensi, error) {
	var data models.Presensi
	err := config.DB.First(&data, id).Error
	return data, err
}

func GetPresensiBySiswa(idSiswa uint) ([]models.Presensi, error) {
	var data []models.Presensi
	err := config.DB.Where("id_siswa = ?", idSiswa).Find(&data).Error
	return data, err
}

func CreatePresensi(data models.Presensi) error {
	return config.DB.Create(&data).Error
}

func UpdatePresensi(id uint, data models.Presensi) error {
	return config.DB.Model(&models.Presensi{}).Where("id_presensi = ?", id).Updates(data).Error
}

func DeletePresensi(id uint) error {
	return config.DB.Delete(&models.Presensi{}, id).Error
}

// =====================
// New Functions
// =====================

// BukaPresensi: Admin/guru membuka sesi presensi untuk seluruh siswa di kelas tertentu.
// Membuat record presensi dengan status "Belum Absen" untuk setiap siswa.
// Jika record untuk siswa + jadwal + tanggal hari ini sudah ada, skip (tidak duplikat).
func BukaPresensi(idKelas uint, idJadwal uint, batasWaktu *time.Time) (int, error) {
	// Ambil semua siswa di kelas ini
	var siswas []models.Siswa
	if err := config.DB.Where("id_kelas = ?", idKelas).Find(&siswas).Error; err != nil {
		return 0, err
	}

	if len(siswas) == 0 {
		return 0, errors.New("tidak ada siswa di kelas ini")
	}

	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	count := 0
	for _, siswa := range siswas {
		// Cek apakah sudah ada record presensi untuk siswa ini pada jadwal + tanggal hari ini
		var existing models.Presensi
		result := config.DB.Where(
			"id_siswa = ? AND id_jadwal = ? AND DATE(tanggal_absen) = DATE(?)",
			siswa.IDSiswa, idJadwal, today,
		).First(&existing)

		if result.Error != nil {
			// Belum ada, buat baru
			presensi := models.Presensi{
				IDSiswa:         siswa.IDSiswa,
				IDJadwal:        idJadwal,
				TanggalAbsen:    &today,
				Status:          "Belum Absen",
				BatasWaktuAbsen: batasWaktu,
			}
			if err := config.DB.Create(&presensi).Error; err != nil {
				return count, err
			}
			count++
		}
	}

	return count, nil
}

// PresensiWithSiswa: response untuk GET presensi by kelas & jadwal
type PresensiWithSiswa struct {
	IDPresensi      uint       `json:"id_presensi"`
	IDSiswa         uint       `json:"id_siswa"`
	NamaSiswa       string     `json:"nama_siswa"`
	NISN            string     `json:"nisn"`
	FotoSiswa       string     `json:"foto_siswa"`
	IDJadwal        uint       `json:"id_jadwal"`
	TanggalAbsen    *time.Time `json:"tanggal_absen"`
	WaktuAbsen      *time.Time `json:"waktu_absen"`
	FotoAbsen       string     `json:"foto_absen"`
	Status          string     `json:"status"`
	KeteranganAbsen string     `json:"keterangan_absen"`
	SuratIzin       string     `json:"surat_izin"`
	BatasWaktuAbsen *time.Time `json:"batas_waktu_absen"`
}

// GetPresensiByKelasAndJadwal: mengambil data presensi + info siswa berdasarkan kelas dan jadwal.
func GetPresensiByKelasAndJadwal(idKelas uint, idJadwal uint) ([]PresensiWithSiswa, error) {
	var result []PresensiWithSiswa

	err := config.DB.
		Table("presensi").
		Select(`presensi.id_presensi, presensi.id_siswa, siswa.nama_siswa, siswa.nisn, siswa.foto_siswa,
			presensi.id_jadwal, presensi.tanggal_absen, presensi.waktu_absen,
			presensi.foto_absen, presensi.status, presensi.keterangan_absen,
			presensi.surat_izin, presensi.batas_waktu_absen`).
		Joins("JOIN siswa ON siswa.id_siswa = presensi.id_siswa").
		Where("siswa.id_kelas = ? AND presensi.id_jadwal = ?", idKelas, idJadwal).
		Order("siswa.nama_siswa ASC").
		Scan(&result).Error

	return result, err
}

// AbsenSiswa: siswa melakukan presensi — update record presensi yang cocok (id_siswa + id_jadwal + tanggal hari ini).
func AbsenSiswa(idSiswa uint, idJadwal uint, data models.Presensi) error {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	// Pastikan record ada
	var existing models.Presensi
	if err := config.DB.Where(
		"id_siswa = ? AND id_jadwal = ? AND DATE(tanggal_absen) = DATE(?)",
		idSiswa, idJadwal, today,
	).First(&existing).Error; err != nil {
		return errors.New("sesi presensi tidak ditemukan untuk siswa dan jadwal ini")
	}

	// Pastikan belum melewati batas waktu
	if existing.BatasWaktuAbsen != nil && now.After(*existing.BatasWaktuAbsen) {
		return errors.New("waktu presensi sudah habis")
	}

	// Set waktu absen sekarang
	data.WaktuAbsen = &now

	// Update
	return config.DB.Model(&models.Presensi{}).
		Where("id_presensi = ?", existing.IDPresensi).
		Updates(map[string]interface{}{
			"waktu_absen":      data.WaktuAbsen,
			"foto_absen":       data.FotoAbsen,
			"status":           data.Status,
			"keterangan_absen": data.KeteranganAbsen,
			"surat_izin":       data.SuratIzin,
		}).Error
}

// PresensiSesiSiswa: DTO untuk sesi presensi siswa hari ini (untuk Android)
type PresensiSesiSiswa struct {
	IDPresensi      uint       `json:"id_presensi"`
	IDJadwal        uint       `json:"id_jadwal"`
	IDKelas         uint       `json:"id_kelas"`
	NamaMapel       string     `json:"nama_mapel"`
	NamaGuru        string     `json:"nama_guru"`
	NamaKelas       string     `json:"nama_kelas"`
	Jenjang         string     `json:"jenjang"`
	JamMulai        string     `json:"jam_mulai"`
	JamSelesai      string     `json:"jam_selesai"`
	JamKe           uint       `json:"jam_ke"`
	Hari            string     `json:"hari"`
	TotalSiswa      int        `json:"total_siswa"`
	SudahHadir      int        `json:"sudah_hadir"`
	BatasWaktuAbsen *time.Time `json:"batas_waktu_absen"`
	Status          string     `json:"status"`
	TanggalAbsen    *time.Time `json:"tanggal_absen"`
	WaktuAbsen      *time.Time `json:"waktu_absen"`
	IsAktif         bool       `json:"is_aktif"`
}

// parseTimeStr mengekstrak jam dan menit dari string waktu ("HH:MM", "HH:MM:SS", atau ISO format).
func parseTimeStr(t string) (hour, minute int, ok bool) {
	// Handle ISO format "0000-01-01T08:00:00Z"
	if strings.Contains(t, "T") {
		parsed, err := time.Parse(time.RFC3339, t)
		if err == nil {
			return parsed.UTC().Hour(), parsed.UTC().Minute(), true
		}
	}
	// Handle "HH:MM:SS" or "HH:MM"
	formats := []string{"15:04:05", "15:04"}
	for _, f := range formats {
		parsed, err := time.Parse(f, t)
		if err == nil {
			return parsed.Hour(), parsed.Minute(), true
		}
	}
	return 0, 0, false
}

// GetPresensiSesiSiswa: mengambil semua sesi presensi untuk siswa tertentu hari ini,
// dilengkapi data jadwal + mapel + guru + kelas dan total siswa/hadir per sesi.
func GetPresensiSesiSiswa(idSiswa uint) ([]PresensiSesiSiswa, error) {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	// Ambil semua presensi siswa ini untuk hari ini
	type rawRow struct {
		IDPresensi      uint       `json:"id_presensi"`
		IDJadwal        uint       `json:"id_jadwal"`
		IDKelas         uint       `json:"id_kelas"`
		NamaMapel       string     `json:"nama_mapel"`
		NamaGuru        string     `json:"nama_guru"`
		NamaKelas       string     `json:"nama_kelas"`
		Jenjang         string     `json:"jenjang"`
		JamMulai        string     `json:"jam_mulai"`
		JamSelesai      string     `json:"jam_selesai"`
		JamKe           uint       `json:"jam_ke"`
		Hari            string     `json:"hari"`
		BatasWaktuAbsen *time.Time `json:"batas_waktu_absen"`
		Status          string     `json:"status"`
		TanggalAbsen    *time.Time `json:"tanggal_absen"`
		WaktuAbsen      *time.Time `json:"waktu_absen"`
	}

	var rows []rawRow
	err := config.DB.
		Table("presensi AS p").
		Select(`p.id_presensi, p.id_jadwal,
			jp.id_kelas,
			mp.nama_mapel,
			g.nama_guru,
			k.nama_kelas,
			k.jenjang,
			jm.jam_mulai,
			jm.jam_selesai,
			jm.jam_ke,
			jp.hari,
			p.batas_waktu_absen,
			p.status,
			p.tanggal_absen,
			p.waktu_absen`).
		Joins("JOIN jadwal_pelajaran jp ON jp.id_jadwal = p.id_jadwal").
		Joins("LEFT JOIN mata_pelajaran mp ON mp.id_mapel = jp.id_mapel").
		Joins("LEFT JOIN guru g ON g.id_guru = jp.id_guru").
		Joins("LEFT JOIN kelas k ON k.id_kelas = jp.id_kelas").
		Joins("LEFT JOIN jam_pelajaran jm ON jm.id_jam = jp.id_jam").
		Where("p.id_siswa = ? AND DATE(p.tanggal_absen) = DATE(?)", idSiswa, today).
		Order("jm.jam_mulai ASC").
		Scan(&rows).Error

	if err != nil {
		return nil, err
	}

	var result []PresensiSesiSiswa
	for _, r := range rows {
		// Hitung total siswa dan sudah hadir untuk jadwal yang sama hari ini
		var totalSiswa int64
		var sudahHadir int64
		config.DB.Model(&models.Presensi{}).
			Where("id_jadwal = ? AND DATE(tanggal_absen) = DATE(?)", r.IDJadwal, today).
			Count(&totalSiswa)
		config.DB.Model(&models.Presensi{}).
			Where("id_jadwal = ? AND DATE(tanggal_absen) = DATE(?) AND status NOT IN ('Belum Absen', 'Alpa')", r.IDJadwal, today).
			Count(&sudahHadir)

		// Tentukan apakah sesi masih aktif
		isAktif := r.Status == "Belum Absen"
		if isAktif {
			if r.BatasWaktuAbsen != nil {
				// Ada batas waktu absen, cek apakah sudah lewat
				isAktif = now.Before(*r.BatasWaktuAbsen)
			} else if r.JamSelesai != "" {
				// Tidak ada batas waktu, fallback ke jam selesai pelajaran
				if endHour, endMin, ok := parseTimeStr(r.JamSelesai); ok {
					todayEnd := time.Date(now.Year(), now.Month(), now.Day(), endHour, endMin, 0, 0, now.Location())
					isAktif = now.Before(todayEnd)
				}
			}
		}

		result = append(result, PresensiSesiSiswa{
			IDPresensi:      r.IDPresensi,
			IDJadwal:        r.IDJadwal,
			IDKelas:         r.IDKelas,
			NamaMapel:       r.NamaMapel,
			NamaGuru:        r.NamaGuru,
			NamaKelas:       r.NamaKelas,
			Jenjang:         r.Jenjang,
			JamMulai:        r.JamMulai,
			JamSelesai:      r.JamSelesai,
			JamKe:           r.JamKe,
			Hari:            r.Hari,
			TotalSiswa:      int(totalSiswa),
			SudahHadir:      int(sudahHadir),
			BatasWaktuAbsen: r.BatasWaktuAbsen,
			Status:          r.Status,
			TanggalAbsen:    r.TanggalAbsen,
			WaktuAbsen:      r.WaktuAbsen,
			IsAktif:         isAktif,
		})
	}

	return result, nil
}

// CutoffPresensi: mengubah semua siswa berstatus "Belum Absen" menjadi "Alpa" untuk kelas + jadwal hari ini.
// POST /api/presensi/cutoff
func CutoffPresensi(idKelas uint, idJadwal uint) (int64, error) {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	result := config.DB.
		Model(&models.Presensi{}).
		Where(
			`id_jadwal = ? AND DATE(tanggal_absen) = DATE(?) AND status = 'Belum Absen'
			AND id_siswa IN (SELECT id_siswa FROM siswa WHERE id_kelas = ?)`,
			idJadwal, today, idKelas,
		).
		Updates(map[string]interface{}{
			"status":      "Alpa",
			"waktu_absen": now,
		})

	return result.RowsAffected, result.Error
}
