package services

import (
	"fmt"
	"presensi-api/config"
	"presensi-api/models"
)

// GetRiwayatKelasBySiswa mengembalikan riwayat kelas untuk siswa tertentu
func GetRiwayatKelasBySiswa(idSiswa uint) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	err := config.DB.
		Table("riwayat_kelas").
		Select("riwayat_kelas.*, kelas.nama_kelas, kelas.jenjang, tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai, tahun_ajaran.semester").
		Joins("LEFT JOIN kelas ON kelas.id_kelas = riwayat_kelas.id_kelas").
		Joins("LEFT JOIN tahun_ajaran ON tahun_ajaran.id_tahun_ajaran = riwayat_kelas.id_tahun_ajaran").
		Where("riwayat_kelas.id_siswa = ?", idSiswa).
		Order("riwayat_kelas.created_at DESC").
		Find(&results).Error
	return results, err
}

// GetRiwayatPresensiBySiswa mengembalikan arsip presensi siswa dari tahun ajaran lama
func GetRiwayatPresensiBySiswa(idSiswa uint) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	err := config.DB.
		Table("riwayat_presensi").
		Select(`riwayat_presensi.*,
			kelas.nama_kelas, kelas.jenjang,
			tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai, tahun_ajaran.semester`).
		Joins("LEFT JOIN kelas ON kelas.id_kelas = riwayat_presensi.id_kelas").
		Joins("LEFT JOIN tahun_ajaran ON tahun_ajaran.id_tahun_ajaran = riwayat_presensi.id_tahun_ajaran").
		Where("riwayat_presensi.id_siswa = ?", idSiswa).
		Order("riwayat_presensi.tanggal_absen DESC").
		Find(&results).Error
	return results, err
}

// GetRiwayatPresensiByTahunAjaran mengembalikan arsip presensi berdasarkan tahun ajaran
func GetRiwayatPresensiByTahunAjaran(idTahunAjaran uint) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	err := config.DB.
		Table("riwayat_presensi").
		Select(`riwayat_presensi.*,
			siswa.nama_siswa, siswa.nisn,
			kelas.nama_kelas, kelas.jenjang,
			tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai, tahun_ajaran.semester`).
		Joins("LEFT JOIN siswa ON siswa.id_siswa = riwayat_presensi.id_siswa").
		Joins("LEFT JOIN kelas ON kelas.id_kelas = riwayat_presensi.id_kelas").
		Joins("LEFT JOIN tahun_ajaran ON tahun_ajaran.id_tahun_ajaran = riwayat_presensi.id_tahun_ajaran").
		Where("riwayat_presensi.id_tahun_ajaran = ?", idTahunAjaran).
		Order("riwayat_presensi.tanggal_absen DESC").
		Find(&results).Error
	return results, err
}

// RekapRiwayatPresensi mengembalikan rekap dari riwayat presensi (jumlah per status)
func RekapRiwayatPresensi(idSiswa uint, idTahunAjaran uint) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	query := config.DB.
		Table("riwayat_presensi").
		Select("riwayat_presensi.status, COUNT(*) as jumlah").
		Group("riwayat_presensi.status")

	if idSiswa > 0 {
		query = query.Where("riwayat_presensi.id_siswa = ?", idSiswa)
	}
	if idTahunAjaran > 0 {
		query = query.Where("riwayat_presensi.id_tahun_ajaran = ?", idTahunAjaran)
	}

	err := query.Find(&results).Error
	return results, err
}

// GetSiswaByKelas mengembalikan daftar siswa di kelas tertentu
func GetSiswaByKelas(idKelas uint) ([]models.Siswa, error) {
	var siswa []models.Siswa
	err := config.DB.Where("id_kelas = ?", idKelas).Find(&siswa).Error
	return siswa, err
}

// KenaikanKelasRequest adalah payload untuk proses kenaikan kelas
type KenaikanKelasRequest struct {
	IDKelasBaru uint   `json:"id_kelas_baru"`
	IDSiswaList []uint `json:"id_siswa_list"`
}

// ProsesKenaikanKelas memindahkan siswa-siswa ke kelas baru,
// mencatat riwayat kelas, dan mengarsipkan data presensi lama.
func ProsesKenaikanKelas(req KenaikanKelasRequest) error {
	if len(req.IDSiswaList) == 0 {
		return fmt.Errorf("tidak ada siswa yang dipilih")
	}

	// Validasi kelas baru
	var kelasBaru models.Kelas
	if err := config.DB.First(&kelasBaru, req.IDKelasBaru).Error; err != nil {
		return fmt.Errorf("kelas tujuan tidak ditemukan")
	}

	tx := config.DB.Begin()

	for _, idSiswa := range req.IDSiswaList {
		// Ambil data siswa saat ini
		var siswa models.Siswa
		if err := tx.First(&siswa, idSiswa).Error; err != nil {
			tx.Rollback()
			return fmt.Errorf("siswa dengan ID %d tidak ditemukan", idSiswa)
		}

		// Simpan riwayat kelas lama jika siswa sudah punya kelas
		if siswa.IDKelas != 0 {
			var kelasLama models.Kelas
			if err := tx.First(&kelasLama, siswa.IDKelas).Error; err == nil {
				// Ambil data tahun ajaran untuk semester
				var tahunAjaran models.TahunAjaran
				var semester string
				if taErr := tx.First(&tahunAjaran, kelasLama.IDTahunAjaran).Error; taErr == nil {
					semester = tahunAjaran.Semester
				}

				// Cek apakah sudah ada riwayat untuk kelas ini
				var count int64
				tx.Model(&models.RiwayatKelas{}).
					Where("id_siswa = ? AND id_kelas = ? AND id_tahun_ajaran = ?", idSiswa, siswa.IDKelas, kelasLama.IDTahunAjaran).
					Count(&count)
				if count == 0 {
					riwayatLama := models.RiwayatKelas{
						IDSiswa:       idSiswa,
						IDKelas:       siswa.IDKelas,
						IDTahunAjaran: kelasLama.IDTahunAjaran,
						Keterangan:    "Kelas Sebelumnya",
					}
					if err := tx.Create(&riwayatLama).Error; err != nil {
						tx.Rollback()
						return fmt.Errorf("gagal menyimpan riwayat kelas lama: %v", err)
					}
				}

				// ── Arsipkan data presensi lama ke riwayat_presensi ──
				var presensiList []models.Presensi
				tx.Where("id_siswa = ?", idSiswa).Find(&presensiList)

				for _, p := range presensiList {
					arsip := models.RiwayatPresensi{
						IDPresensiAsli:    p.IDPresensi,
						IDSiswa:           p.IDSiswa,
						IDJadwal:          p.IDJadwal,
						IDKelas:           siswa.IDKelas,
						IDTahunAjaran:     kelasLama.IDTahunAjaran,
						Semester:          semester,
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
						return fmt.Errorf("gagal mengarsipkan presensi siswa %d: %v", idSiswa, err)
					}
				}

				// Hapus data presensi lama dari tabel utama (sudah diarsipkan)
				if len(presensiList) > 0 {
					if err := tx.Where("id_siswa = ?", idSiswa).Delete(&models.Presensi{}).Error; err != nil {
						tx.Rollback()
						return fmt.Errorf("gagal membersihkan presensi lama siswa %d: %v", idSiswa, err)
					}
				}
			}
		}

		// Catat riwayat kelas baru
		riwayatBaru := models.RiwayatKelas{
			IDSiswa:       idSiswa,
			IDKelas:       req.IDKelasBaru,
			IDTahunAjaran: kelasBaru.IDTahunAjaran,
			Keterangan:    "Naik Kelas",
		}
		if err := tx.Create(&riwayatBaru).Error; err != nil {
			tx.Rollback()
			return fmt.Errorf("gagal menyimpan riwayat kelas baru: %v", err)
		}

		// Update id_kelas siswa
		if err := tx.Model(&models.Siswa{}).Where("id_siswa = ?", idSiswa).Update("id_kelas", req.IDKelasBaru).Error; err != nil {
			tx.Rollback()
			return fmt.Errorf("gagal memperbarui kelas siswa: %v", err)
		}
	}

	return tx.Commit().Error
}
