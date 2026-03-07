package services

import (
	"fmt"
	"presensi-api/config"
	"presensi-api/models"
	"time"
)

func GetAllTahunAjaran() ([]models.TahunAjaran, error) {
	var data []models.TahunAjaran
	err := config.DB.Order("tahun_mulai DESC, semester ASC").Find(&data).Error
	return data, err
}

func GetTahunAjaranByID(id uint) (models.TahunAjaran, error) {
	var data models.TahunAjaran
	err := config.DB.First(&data, id).Error
	return data, err
}

// CheckDuplicate mengecek apakah kombinasi tahun_mulai + tahun_selesai + semester sudah ada
func CheckDuplicateTahunAjaran(tahunMulai, tahunSelesai int, semester string, excludeID uint) (bool, error) {
	var count int64
	query := config.DB.Model(&models.TahunAjaran{}).
		Where("tahun_mulai = ? AND tahun_selesai = ? AND semester = ?", tahunMulai, tahunSelesai, semester)
	if excludeID > 0 {
		query = query.Where("id_tahun_ajaran != ?", excludeID)
	}
	err := query.Count(&count).Error
	return count > 0, err
}

// CreateTahunAjaranPair membuat 2 record sekaligus (Ganjil + Genap) dalam satu transaksi
func CreateTahunAjaranPair(tahunMulai, tahunSelesai int, status string) ([]models.TahunAjaran, error) {
	// Cek duplikat untuk kedua semester
	for _, sem := range []string{"Ganjil", "Genap"} {
		exists, err := CheckDuplicateTahunAjaran(tahunMulai, tahunSelesai, sem, 0)
		if err != nil {
			return nil, err
		}
		if exists {
			return nil, fmt.Errorf("Tahun ajaran %d/%d semester %s sudah ada", tahunMulai, tahunSelesai, sem)
		}
	}

	ganjil := models.TahunAjaran{
		TahunMulai:   tahunMulai,
		TahunSelesai: tahunSelesai,
		Semester:     "Ganjil",
		Status:       status,
	}
	genap := models.TahunAjaran{
		TahunMulai:   tahunMulai,
		TahunSelesai: tahunSelesai,
		Semester:     "Genap",
		Status:       status,
	}

	tx := config.DB.Begin()
	if err := tx.Create(&ganjil).Error; err != nil {
		tx.Rollback()
		return nil, fmt.Errorf("Gagal membuat semester Ganjil: %v", err)
	}
	if err := tx.Create(&genap).Error; err != nil {
		tx.Rollback()
		return nil, fmt.Errorf("Gagal membuat semester Genap: %v", err)
	}
	tx.Commit()

	return []models.TahunAjaran{ganjil, genap}, nil
}

func CreateTahunAjaran(data models.TahunAjaran) error {
	return config.DB.Create(&data).Error
}

func UpdateTahunAjaran(id uint, data models.TahunAjaran) error {
	return config.DB.Model(&models.TahunAjaran{}).Where("id_tahun_ajaran = ?", id).Updates(data).Error
}

func DeleteTahunAjaran(id uint) error {
	return config.DB.Delete(&models.TahunAjaran{}, id).Error
}

// DeleteTahunAjaranPair menghapus kedua semester (Ganjil+Genap) untuk tahun yang sama
func DeleteTahunAjaranPair(tahunMulai, tahunSelesai int) error {
	return config.DB.Where("tahun_mulai = ? AND tahun_selesai = ?", tahunMulai, tahunSelesai).
		Delete(&models.TahunAjaran{}).Error
}

// AktifkanSemesterGenapService mengaktifkan semester Genap dan menonaktifkan
// semester Ganjil pada tahun ajaran yang sama, dalam satu transaksi.
// Juga mengarsipkan data presensi semester Ganjil ke riwayat_presensi.
func AktifkanSemesterGenapService(idGenap uint) error {
	// Ambil data semester Genap
	var genap models.TahunAjaran
	if err := config.DB.First(&genap, idGenap).Error; err != nil {
		return fmt.Errorf("semester Genap tidak ditemukan")
	}
	if genap.Semester != "Genap" {
		return fmt.Errorf("ID yang diberikan bukan semester Genap")
	}

	// Cari semester Ganjil terkait
	var ganjil models.TahunAjaran
	if err := config.DB.Where("tahun_mulai = ? AND tahun_selesai = ? AND semester = ?",
		genap.TahunMulai, genap.TahunSelesai, "Ganjil").First(&ganjil).Error; err != nil {
		return fmt.Errorf("semester Ganjil tidak ditemukan")
	}

	now := time.Now()
	tx := config.DB.Begin()

	// ── Arsipkan data presensi semester Ganjil ke riwayat_presensi ──
	// Ambil semua presensi yang terkait dengan jadwal di tahun ajaran Ganjil
	var presensiList []models.Presensi
	if err := tx.
		Joins("JOIN jadwal_pelajaran ON jadwal_pelajaran.id_jadwal = presensi.id_jadwal").
		Where("jadwal_pelajaran.id_tahun_ajaran = ?", ganjil.IDTahunAjaran).
		Find(&presensiList).Error; err != nil {
		tx.Rollback()
		return fmt.Errorf("gagal mengambil data presensi: %v", err)
	}

	for _, p := range presensiList {
		// Cek apakah presensi ini sudah diarsipkan sebelumnya
		var count int64
		tx.Model(&models.RiwayatPresensi{}).Where("id_presensi_asli = ?", p.IDPresensi).Count(&count)
		if count > 0 {
			continue // Sudah diarsipkan, skip
		}

		// Ambil data siswa untuk mengetahui kelas saat ini
		var siswa models.Siswa
		if err := tx.First(&siswa, p.IDSiswa).Error; err != nil {
			continue // Siswa tidak ditemukan, skip
		}

		// Ambil data jadwal untuk detail
		var jadwal models.JadwalPelajaran
		idKelas := siswa.IDKelas
		if err := tx.First(&jadwal, p.IDJadwal).Error; err == nil {
			idKelas = jadwal.IDKelas // Gunakan kelas dari jadwal jika tersedia
		}

		arsip := models.RiwayatPresensi{
			IDPresensiAsli:    p.IDPresensi,
			IDSiswa:           p.IDSiswa,
			IDJadwal:          p.IDJadwal,
			IDKelas:           idKelas,
			IDTahunAjaran:     ganjil.IDTahunAjaran,
			Semester:          "Ganjil",
			TanggalAbsen:      p.TanggalAbsen,
			WaktuAbsen:        p.WaktuAbsen,
			FotoAbsen:         p.FotoAbsen,
			Status:            p.Status,
			KeteranganAbsen:   p.KeteranganAbsen,
			SuratIzin:         p.SuratIzin,
			AlasanPenolakan:   p.AlasanPenolakan,
			BatasWaktuAbsen:   p.BatasWaktuAbsen,
			IDKeteranganAbsen: p.IDKeteranganAbsen,
		}
		if err := tx.Create(&arsip).Error; err != nil {
			tx.Rollback()
			return fmt.Errorf("gagal mengarsipkan presensi: %v", err)
		}
	}

	// Aktifkan semester Genap
	if err := tx.Model(&models.TahunAjaran{}).Where("id_tahun_ajaran = ?", idGenap).
		Updates(map[string]interface{}{"status": "Aktif", "updated_at": now}).Error; err != nil {
		tx.Rollback()
		return fmt.Errorf("gagal mengaktifkan semester Genap: %v", err)
	}

	// Nonaktifkan semua semester Ganjil pada tahun yang sama
	if err := tx.Model(&models.TahunAjaran{}).
		Where("tahun_mulai = ? AND tahun_selesai = ? AND semester = ?",
			genap.TahunMulai, genap.TahunSelesai, "Ganjil").
		Updates(map[string]interface{}{"status": "Tidak Aktif", "updated_at": now}).Error; err != nil {
		tx.Rollback()
		return fmt.Errorf("gagal menonaktifkan semester Ganjil: %v", err)
	}

	return tx.Commit().Error
}
