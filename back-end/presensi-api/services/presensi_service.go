package services

import (
	"errors"
	"fmt"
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

// GetPresensiAktif: Ambil sesi presensi yang masih aktif.
// Aktif jika: batas_waktu_absen > now ATAU (batas_waktu_absen IS NULL AND tanggal_absen = hari ini)
func GetPresensiAktif() ([]models.Presensi, error) {
	var data []models.Presensi
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	err := config.DB.Where(
		"(batas_waktu_absen > ?) OR (batas_waktu_absen IS NULL AND DATE(tanggal_absen) = DATE(?))",
		now, today,
	).Find(&data).Error
	return data, err
}

// GetPresensiSelesai: Ambil sesi presensi yang sudah selesai.
// Selesai jika: batas_waktu_absen <= now ATAU tanggal_absen < hari ini
func GetPresensiSelesai() ([]models.Presensi, error) {
	var data []models.Presensi
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	err := config.DB.Where(
		"(batas_waktu_absen IS NOT NULL AND batas_waktu_absen <= ?) OR (DATE(tanggal_absen) < DATE(?))",
		now, today,
	).Find(&data).Error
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

// UpdatePresensiMap: update presensi menggunakan map agar zero-value (string kosong) juga ter-update.
func UpdatePresensiMap(id uint, updates map[string]interface{}) error {
	return config.DB.Model(&models.Presensi{}).Where("id_presensi = ?", id).Updates(updates).Error
}

func DeletePresensi(id uint) error {
	return config.DB.Delete(&models.Presensi{}, id).Error
}

// =====================
// New Functions
// =====================

// hariIndonesia mengonversi time.Weekday ke nama hari dalam Bahasa Indonesia.
func hariIndonesia(w time.Weekday) string {
	switch w {
	case time.Monday:
		return "Senin"
	case time.Tuesday:
		return "Selasa"
	case time.Wednesday:
		return "Rabu"
	case time.Thursday:
		return "Kamis"
	case time.Friday:
		return "Jumat"
	case time.Saturday:
		return "Sabtu"
	case time.Sunday:
		return "Minggu"
	default:
		return ""
	}
}

// BukaPresensi: Admin/guru membuka sesi presensi untuk seluruh siswa di kelas tertentu.
// Membuat record presensi dengan status "Belum Absen" untuk setiap siswa.
// Jika record untuk siswa + jadwal + tanggal hari ini sudah ada, skip (tidak duplikat).
// idKeteranganAbsen: jika diisi, presensi terikat lokasi (di dalam sekolah). Jika nil, di luar (bebas).
func BukaPresensi(idKelas uint, idJadwal uint, batasWaktu *time.Time, idKeteranganAbsen *uint, diluarJadwal bool) (int, error) {
	// Validasi lokasi jika mode "di dalam sekolah" (id_keterangan_absen tidak nil)
	if idKeteranganAbsen != nil && *idKeteranganAbsen > 0 {
		lokasi, err := GetKeteranganAbsenLokasiByID(*idKeteranganAbsen)
		if err != nil {
			return 0, errors.New("lokasi tidak ditemukan")
		}
		// Pastikan lokasi memiliki koordinat dan radius yang valid
		if lokasi.Latitude == 0 || lokasi.Longitude == 0 {
			return 0, errors.New("lokasi tidak memiliki koordinat yang valid. Silakan atur koordinat lokasi terlebih dahulu")
		}
		if lokasi.Radius <= 0 {
			return 0, errors.New("lokasi tidak memiliki radius yang valid. Silakan atur radius lokasi terlebih dahulu")
		}
	}

	// Validasi: pastikan hari ini sesuai dengan hari di jadwal pelajaran
	var jadwal models.JadwalPelajaran
	if err := config.DB.First(&jadwal, idJadwal).Error; err != nil {
		return 0, errors.New("jadwal pelajaran tidak ditemukan")
	}

	now := time.Now()
	if !diluarJadwal {
		hariIni := hariIndonesia(now.Weekday())
		if !strings.EqualFold(hariIni, jadwal.Hari) {
			return 0, fmt.Errorf("tidak bisa membuka presensi: jadwal ini untuk hari %s, sedangkan hari ini adalah %s", jadwal.Hari, hariIni)
		}
	}

	// Ambil semua siswa di kelas ini
	var siswas []models.Siswa
	if err := config.DB.Where("id_kelas = ?", idKelas).Find(&siswas).Error; err != nil {
		return 0, err
	}

	if len(siswas) == 0 {
		return 0, errors.New("tidak ada siswa di kelas ini")
	}

	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	// Cek apakah sesi presensi untuk jadwal ini pada hari ini sudah pernah dibuka
	var existingCount int64
	config.DB.Model(&models.Presensi{}).Where(
		"id_jadwal = ? AND DATE(tanggal_absen) = DATE(?) AND id_siswa IN (SELECT id_siswa FROM siswa WHERE id_kelas = ?)",
		idJadwal, today, idKelas,
	).Count(&existingCount)

	if existingCount > 0 {
		return 0, errors.New("sesi presensi untuk jadwal ini pada hari ini sudah dibuka sebelumnya")
	}

	count := 0
	for _, siswa := range siswas {
		presensi := models.Presensi{
			IDSiswa:           siswa.IDSiswa,
			IDJadwal:          idJadwal,
			TanggalAbsen:      &today,
			Status:            "Belum Absen",
			BatasWaktuAbsen:   batasWaktu,
			IDKeteranganAbsen: idKeteranganAbsen,
		}
		if err := config.DB.Create(&presensi).Error; err != nil {
			return count, err
		}
		count++
	}

	return count, nil
}

// PresensiWithSiswa: response untuk GET presensi by kelas & jadwal
type PresensiWithSiswa struct {
	IDPresensi        uint       `json:"id_presensi"`
	IDSiswa           uint       `json:"id_siswa"`
	NamaSiswa         string     `json:"nama_siswa"`
	NISN              string     `json:"nisn"`
	FotoSiswa         string     `json:"foto_siswa"`
	IDJadwal          uint       `json:"id_jadwal"`
	TanggalAbsen      *time.Time `json:"tanggal_absen"`
	WaktuAbsen        *time.Time `json:"waktu_absen"`
	FotoAbsen         string     `json:"foto_absen"`
	Status            string     `json:"status"`
	KeteranganAbsen   string     `json:"keterangan_absen"`
	AlasanPenolakan   string     `json:"alasan_penolakan"`
	SuratIzin         string     `json:"surat_izin"`
	BatasWaktuAbsen   *time.Time `json:"batas_waktu_absen"`
	IDKeteranganAbsen *uint      `json:"id_keterangan_absen"`
	NamaKeterangan    string     `json:"nama_keterangan"`
}

// UpdateBatasWaktuSesi: update batas_waktu_absen untuk semua record presensi dalam satu sesi (kelas + jadwal + tanggal).
// Jika batasWaktu nil, batas waktu dihapus (tidak terbatas).
func UpdateBatasWaktuSesi(idKelas uint, idJadwal uint, tanggal string, batasWaktu *time.Time) error {
	return config.DB.Exec(
		`UPDATE presensi SET batas_waktu_absen = ? WHERE id_jadwal = ? AND DATE(tanggal_absen) = ? AND id_siswa IN (SELECT id_siswa FROM siswa WHERE id_kelas = ?)`,
		batasWaktu, idJadwal, tanggal, idKelas,
	).Error
}

// GetPresensiByKelasAndJadwal: mengambil data presensi + info siswa berdasarkan kelas dan jadwal.
func GetPresensiByKelasAndJadwal(idKelas uint, idJadwal uint, tanggal string) ([]PresensiWithSiswa, error) {
	var result []PresensiWithSiswa

	query := config.DB.
		Table("presensi").
		Select(`presensi.id_presensi, presensi.id_siswa, siswa.nama_siswa, siswa.nisn, siswa.foto_siswa,
			presensi.id_jadwal, presensi.tanggal_absen, presensi.waktu_absen,
			presensi.foto_absen, presensi.status, presensi.keterangan_absen,
			presensi.alasan_penolakan, presensi.surat_izin, presensi.batas_waktu_absen,
			presensi.id_keterangan_absen,
			COALESCE(kal.nama_keterangan, '') as nama_keterangan`).
		Joins("JOIN siswa ON siswa.id_siswa = presensi.id_siswa").
		Joins("LEFT JOIN keterangan_absen_lokasi kal ON kal.id_keterangan_absen = presensi.id_keterangan_absen").
		Where("siswa.id_kelas = ? AND presensi.id_jadwal = ?", idKelas, idJadwal)

	if tanggal != "" {
		query = query.Where("DATE(presensi.tanggal_absen) = ?", tanggal)
	}

	err := query.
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
	updateMap := map[string]interface{}{
		"waktu_absen":      data.WaktuAbsen,
		"foto_absen":       data.FotoAbsen,
		"status":           data.Status,
		"keterangan_absen": data.KeteranganAbsen,
		"surat_izin":       data.SuratIzin,
	}
	if data.IDKeteranganAbsen != nil {
		updateMap["id_keterangan_absen"] = data.IDKeteranganAbsen
	}
	return config.DB.Model(&models.Presensi{}).
		Where("id_presensi = ?", existing.IDPresensi).
		Updates(updateMap).Error
}

// PresensiSesiSiswa: DTO untuk sesi presensi siswa hari ini (untuk Android)
type PresensiSesiSiswa struct {
	IDPresensi        uint       `json:"id_presensi"`
	IDJadwal          uint       `json:"id_jadwal"`
	IDKelas           uint       `json:"id_kelas"`
	NamaMapel         string     `json:"nama_mapel"`
	NamaGuru          string     `json:"nama_guru"`
	NamaKelas         string     `json:"nama_kelas"`
	Jenjang           string     `json:"jenjang"`
	JamMulai          string     `json:"jam_mulai"`
	JamSelesai        string     `json:"jam_selesai"`
	JamKe             uint       `json:"jam_ke"`
	Hari              string     `json:"hari"`
	TotalSiswa        int        `json:"total_siswa"`
	SudahHadir        int        `json:"sudah_hadir"`
	BatasWaktuAbsen   *time.Time `json:"batas_waktu_absen"`
	Status            string     `json:"status"`
	TanggalAbsen      *time.Time `json:"tanggal_absen"`
	WaktuAbsen        *time.Time `json:"waktu_absen"`
	IsAktif           bool       `json:"is_aktif"`
	IDKeteranganAbsen *uint      `json:"id_keterangan_absen"`
	LokasiNama        string     `json:"lokasi_nama"`
	LokasiLatitude    float64    `json:"lokasi_latitude"`
	LokasiLongitude   float64    `json:"lokasi_longitude"`
	LokasiRadius      float64    `json:"lokasi_radius"`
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

// GetPresensiBySiswaAndJadwalToday: ambil presensi siswa untuk jadwal hari ini.
func GetPresensiBySiswaAndJadwalToday(idSiswa uint, idJadwal uint) (models.Presensi, error) {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	var data models.Presensi
	err := config.DB.Where(
		"id_siswa = ? AND id_jadwal = ? AND DATE(tanggal_absen) = DATE(?)",
		idSiswa, idJadwal, today,
	).First(&data).Error
	return data, err
}

// GetPresensiSesiSiswa: mengambil semua sesi presensi untuk siswa tertentu,
// termasuk sesi aktif hari ini dan riwayat presensi 30 hari terakhir.
func GetPresensiSesiSiswa(idSiswa uint) ([]PresensiSesiSiswa, error) {
	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	// Ambil data 30 hari terakhir agar riwayat presensi yang sudah selesai juga tampil
	startDate := today.AddDate(0, 0, -30)

	type rawRow struct {
		IDPresensi        uint       `json:"id_presensi"`
		IDJadwal          uint       `json:"id_jadwal"`
		IDKelas           uint       `json:"id_kelas"`
		NamaMapel         string     `json:"nama_mapel"`
		NamaGuru          string     `json:"nama_guru"`
		NamaKelas         string     `json:"nama_kelas"`
		Jenjang           string     `json:"jenjang"`
		JamMulai          string     `json:"jam_mulai"`
		JamSelesai        string     `json:"jam_selesai"`
		JamKe             uint       `json:"jam_ke"`
		Hari              string     `json:"hari"`
		BatasWaktuAbsen   *time.Time `json:"batas_waktu_absen"`
		Status            string     `json:"status"`
		TanggalAbsen      *time.Time `json:"tanggal_absen"`
		WaktuAbsen        *time.Time `json:"waktu_absen"`
		IDKeteranganAbsen *uint      `json:"id_keterangan_absen"`
		LokasiNama        string     `json:"lokasi_nama"`
		LokasiLatitude    float64    `json:"lokasi_latitude"`
		LokasiLongitude   float64    `json:"lokasi_longitude"`
		LokasiRadius      float64    `json:"lokasi_radius"`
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
			p.waktu_absen,
			p.id_keterangan_absen,
			COALESCE(kal.nama_keterangan, '') as lokasi_nama,
			COALESCE(kal.latitude, 0) as lokasi_latitude,
			COALESCE(kal.longitude, 0) as lokasi_longitude,
			COALESCE(kal.radius, 0) as lokasi_radius`).
		Joins("JOIN jadwal_pelajaran jp ON jp.id_jadwal = p.id_jadwal").
		Joins("LEFT JOIN mata_pelajaran mp ON mp.id_mapel = jp.id_mapel").
		Joins("LEFT JOIN guru g ON g.id_guru = jp.id_guru").
		Joins("LEFT JOIN kelas k ON k.id_kelas = jp.id_kelas").
		Joins("LEFT JOIN jam_pelajaran jm ON jm.id_jam = jp.id_jam").
		Joins("LEFT JOIN keterangan_absen_lokasi kal ON kal.id_keterangan_absen = p.id_keterangan_absen").
		Where("p.id_siswa = ? AND p.tanggal_absen >= ?", idSiswa, startDate).
		Order("p.tanggal_absen DESC, jm.jam_mulai ASC").
		Scan(&rows).Error

	if err != nil {
		return nil, err
	}

	var result []PresensiSesiSiswa
	for _, r := range rows {
		// Gunakan tanggal_absen milik record ini untuk menghitung total & hadir
		absenDate := today
		if r.TanggalAbsen != nil {
			absenDate = time.Date(r.TanggalAbsen.Year(), r.TanggalAbsen.Month(), r.TanggalAbsen.Day(), 0, 0, 0, 0, r.TanggalAbsen.Location())
		}

		var totalSiswa int64
		var sudahHadir int64
		config.DB.Model(&models.Presensi{}).
			Where("id_jadwal = ? AND DATE(tanggal_absen) = DATE(?)", r.IDJadwal, absenDate).
			Count(&totalSiswa)
		config.DB.Model(&models.Presensi{}).
			Where("id_jadwal = ? AND DATE(tanggal_absen) = DATE(?) AND status NOT IN ('Belum Absen', 'Alpa')", r.IDJadwal, absenDate).
			Count(&sudahHadir)

		// Tentukan apakah sesi masih aktif:
		// Hanya sesi HARI INI dengan status "Belum Absen" yang bisa aktif
		isAktif := false
		if r.TanggalAbsen != nil {
			isToday := r.TanggalAbsen.Year() == now.Year() &&
				r.TanggalAbsen.Month() == now.Month() &&
				r.TanggalAbsen.Day() == now.Day()

			if isToday && r.Status == "Belum Absen" {
				isAktif = true
				if r.BatasWaktuAbsen != nil {
					isAktif = now.Before(*r.BatasWaktuAbsen)
				} else if r.JamSelesai != "" {
					if endHour, endMin, ok := parseTimeStr(r.JamSelesai); ok {
						todayEnd := time.Date(now.Year(), now.Month(), now.Day(), endHour, endMin, 0, 0, now.Location())
						isAktif = now.Before(todayEnd)
					}
				}
			}
		}

		result = append(result, PresensiSesiSiswa{
			IDPresensi:        r.IDPresensi,
			IDJadwal:          r.IDJadwal,
			IDKelas:           r.IDKelas,
			NamaMapel:         r.NamaMapel,
			NamaGuru:          r.NamaGuru,
			NamaKelas:         r.NamaKelas,
			Jenjang:           r.Jenjang,
			JamMulai:          r.JamMulai,
			JamSelesai:        r.JamSelesai,
			JamKe:             r.JamKe,
			Hari:              r.Hari,
			TotalSiswa:        int(totalSiswa),
			SudahHadir:        int(sudahHadir),
			BatasWaktuAbsen:   r.BatasWaktuAbsen,
			Status:            r.Status,
			TanggalAbsen:      r.TanggalAbsen,
			WaktuAbsen:        r.WaktuAbsen,
			IsAktif:           isAktif,
			IDKeteranganAbsen: r.IDKeteranganAbsen,
			LokasiNama:        r.LokasiNama,
			LokasiLatitude:    r.LokasiLatitude,
			LokasiLongitude:   r.LokasiLongitude,
			LokasiRadius:      r.LokasiRadius,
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

// DeleteSesiPresensi: menghapus semua record presensi untuk kelas + jadwal + tanggal tertentu.
// DELETE /api/presensi/sesi
func DeleteSesiPresensi(idKelas uint, idJadwal uint, tanggal string) (int64, error) {
	result := config.DB.
		Where(
			`id_jadwal = ? AND DATE(tanggal_absen) = DATE(?)
			AND id_siswa IN (SELECT id_siswa FROM siswa WHERE id_kelas = ?)`,
			idJadwal, tanggal, idKelas,
		).
		Delete(&models.Presensi{})

	return result.RowsAffected, result.Error
}
