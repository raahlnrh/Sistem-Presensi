package services

import (
	"fmt"
	"presensi-api/config"
	"presensi-api/models"
	"time"
)

// GetRiwayatKelasBySiswa mengembalikan riwayat kelas untuk siswa tertentu
func GetRiwayatKelasBySiswa(idSiswa uint) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	err := config.DB.
		Table("riwayat_kelas").
		Select(`riwayat_kelas.*, 
			kelas_lama.nama_kelas as nama_kelas_lama, kelas_lama.jenjang as jenjang_lama,
			kelas_baru.nama_kelas as nama_kelas_baru, kelas_baru.jenjang as jenjang_baru,
			tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai, tahun_ajaran.semester`).
		Joins("LEFT JOIN kelas kelas_lama ON kelas_lama.id_kelas = riwayat_kelas.id_kelas_lama").
		Joins("LEFT JOIN kelas kelas_baru ON kelas_baru.id_kelas = riwayat_kelas.id_kelas_baru").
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

// GetRiwayatPresensiByKelas mengembalikan arsip presensi berdasarkan kelas
func GetRiwayatPresensiByKelas(idKelas uint) ([]map[string]interface{}, error) {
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
		Where("riwayat_presensi.id_kelas = ?", idKelas).
		Order("riwayat_presensi.tanggal_absen DESC").
		Find(&results).Error
	return results, err
}

// GetRiwayatPresensiFiltered mengembalikan arsip presensi dengan filter fleksibel
func GetRiwayatPresensiFiltered(idSiswa, idKelas, idTahunAjaran uint, semester string) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	query := config.DB.
		Table("riwayat_presensi").
		Select(`riwayat_presensi.*,
			siswa.nama_siswa, siswa.nisn,
			kelas.nama_kelas, kelas.jenjang,
			tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai, tahun_ajaran.semester as ta_semester`).
		Joins("LEFT JOIN siswa ON siswa.id_siswa = riwayat_presensi.id_siswa").
		Joins("LEFT JOIN kelas ON kelas.id_kelas = riwayat_presensi.id_kelas").
		Joins("LEFT JOIN tahun_ajaran ON tahun_ajaran.id_tahun_ajaran = riwayat_presensi.id_tahun_ajaran")

	if idSiswa > 0 {
		query = query.Where("riwayat_presensi.id_siswa = ?", idSiswa)
	}
	if idKelas > 0 {
		query = query.Where("riwayat_presensi.id_kelas = ?", idKelas)
	}
	if idTahunAjaran > 0 {
		query = query.Where("riwayat_presensi.id_tahun_ajaran = ?", idTahunAjaran)
	}
	if semester != "" {
		query = query.Where("riwayat_presensi.semester = ?", semester)
	}

	err := query.Order("riwayat_presensi.tanggal_absen DESC").Find(&results).Error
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
	IDKelasBaru   uint   `json:"id_kelas_baru"`
	IDSiswaList   []uint `json:"id_siswa_list"`
	TipePerubahan string `json:"tipe_perubahan"` // "Naik Kelas", "Pindah Kelas", etc.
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

	// Set default tipe perubahan
	tipePerubahan := req.TipePerubahan
	if tipePerubahan == "" {
		tipePerubahan = "Naik Kelas"
	}

	now := time.Now()
	tx := config.DB.Begin()

	for _, idSiswa := range req.IDSiswaList {
		// Ambil data siswa saat ini
		var siswa models.Siswa
		if err := tx.First(&siswa, idSiswa).Error; err != nil {
			tx.Rollback()
			return fmt.Errorf("siswa dengan ID %d tidak ditemukan", idSiswa)
		}

		var idKelasLama *uint

		// Simpan riwayat kelas dan arsipkan presensi jika siswa sudah punya kelas
		if siswa.IDKelas != 0 {
			idKelasLama = &siswa.IDKelas

			var kelasLama models.Kelas
			if err := tx.First(&kelasLama, siswa.IDKelas).Error; err == nil {
				// ── Arsipkan data presensi lama ke riwayat_presensi ──
				// Ambil semua presensi siswa yang belum diarsipkan
				var presensiList []models.Presensi
				tx.Where("id_siswa = ?", idSiswa).Find(&presensiList)

				for _, p := range presensiList {
					// Cek apakah presensi ini sudah diarsipkan sebelumnya
					var count int64
					tx.Model(&models.RiwayatPresensi{}).Where("id_presensi_asli = ?", p.IDPresensi).Count(&count)
					if count > 0 {
						continue // Sudah diarsipkan, skip
					}

					// Ambil data jadwal untuk menentukan tahun ajaran dan kelas yang benar
					var jadwal models.JadwalPelajaran
					var idTahunAjaranPresensi uint
					var semester string
					var idKelasPresensi uint = siswa.IDKelas

					if err := tx.First(&jadwal, p.IDJadwal).Error; err == nil {
						idTahunAjaranPresensi = jadwal.IDTahunAjaran
						idKelasPresensi = jadwal.IDKelas

						// Ambil semester dari tahun ajaran jadwal
						var ta models.TahunAjaran
						if taErr := tx.First(&ta, jadwal.IDTahunAjaran).Error; taErr == nil {
							semester = ta.Semester
						}
					} else {
						// Fallback ke tahun ajaran kelas lama jika jadwal tidak ditemukan
						idTahunAjaranPresensi = kelasLama.IDTahunAjaran
						var ta models.TahunAjaran
						if taErr := tx.First(&ta, kelasLama.IDTahunAjaran).Error; taErr == nil {
							semester = ta.Semester
						}
					}

					arsip := models.RiwayatPresensi{
						IDPresensiAsli:    p.IDPresensi,
						IDSiswa:           p.IDSiswa,
						IDJadwal:          p.IDJadwal,
						IDKelas:           idKelasPresensi,
						IDTahunAjaran:     idTahunAjaranPresensi,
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

		// Catat riwayat perubahan kelas dengan model baru
		riwayat := models.RiwayatKelas{
			IDSiswa:          idSiswa,
			IDKelasLama:      idKelasLama,
			IDKelasBaru:      req.IDKelasBaru,
			IDTahunAjaran:    kelasBaru.IDTahunAjaran,
			TipePerubahan:    tipePerubahan,
			TanggalPerubahan: &now,
			Keterangan:       fmt.Sprintf("Perpindahan ke kelas %s", kelasBaru.NamaKelas),
		}
		if err := tx.Create(&riwayat).Error; err != nil {
			tx.Rollback()
			return fmt.Errorf("gagal menyimpan riwayat kelas: %v", err)
		}

		// Update id_kelas siswa
		if err := tx.Model(&models.Siswa{}).Where("id_siswa = ?", idSiswa).Update("id_kelas", req.IDKelasBaru).Error; err != nil {
			tx.Rollback()
			return fmt.Errorf("gagal memperbarui kelas siswa: %v", err)
		}
	}

	return tx.Commit().Error
}

// GetRiwayatPresensiSesi mengembalikan daftar sesi presensi yang sudah diarsipkan
// dikelompokkan berdasarkan kelas, jadwal, dan tanggal
func GetRiwayatPresensiSesi(idKelas, idTahunAjaran uint) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	query := config.DB.
		Table("riwayat_presensi").
		Select(`riwayat_presensi.id_kelas, riwayat_presensi.id_jadwal, DATE(riwayat_presensi.tanggal_absen) as tanggal,
			riwayat_presensi.id_tahun_ajaran, riwayat_presensi.semester,
			kelas.nama_kelas, kelas.jenjang,
			jadwal_pelajaran.hari, jadwal_pelajaran.id_mapel, jadwal_pelajaran.id_jam,
			mata_pelajaran.nama_mapel,
			jam_pelajaran.jam_ke,
			tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai,
			COUNT(*) as total_siswa`).
		Joins("LEFT JOIN kelas ON kelas.id_kelas = riwayat_presensi.id_kelas").
		Joins("LEFT JOIN jadwal_pelajaran ON jadwal_pelajaran.id_jadwal = riwayat_presensi.id_jadwal").
		Joins("LEFT JOIN mata_pelajaran ON mata_pelajaran.id_mapel = jadwal_pelajaran.id_mapel").
		Joins("LEFT JOIN jam_pelajaran ON jam_pelajaran.id_jam = jadwal_pelajaran.id_jam").
		Joins("LEFT JOIN tahun_ajaran ON tahun_ajaran.id_tahun_ajaran = riwayat_presensi.id_tahun_ajaran").
		Group("riwayat_presensi.id_kelas, riwayat_presensi.id_jadwal, DATE(riwayat_presensi.tanggal_absen), riwayat_presensi.id_tahun_ajaran, riwayat_presensi.semester, kelas.nama_kelas, kelas.jenjang, jadwal_pelajaran.hari, jadwal_pelajaran.id_mapel, jadwal_pelajaran.id_jam, mata_pelajaran.nama_mapel, jam_pelajaran.jam_ke, tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai").
		Order("tanggal DESC")

	if idKelas > 0 {
		query = query.Where("riwayat_presensi.id_kelas = ?", idKelas)
	}
	if idTahunAjaran > 0 {
		query = query.Where("riwayat_presensi.id_tahun_ajaran = ?", idTahunAjaran)
	}

	err := query.Find(&results).Error
	return results, err
}

// GetRiwayatPresensiSesiDetail mengembalikan detail sesi presensi (semua siswa dalam sesi tersebut)
func GetRiwayatPresensiSesiDetail(idKelas, idJadwal uint, tanggal string) ([]map[string]interface{}, error) {
	var results []map[string]interface{}
	err := config.DB.
		Table("riwayat_presensi").
		Select(`riwayat_presensi.*,
			siswa.nama_siswa, siswa.nisn, siswa.foto_siswa,
			kelas.nama_kelas, kelas.jenjang,
			tahun_ajaran.tahun_mulai, tahun_ajaran.tahun_selesai`).
		Joins("LEFT JOIN siswa ON siswa.id_siswa = riwayat_presensi.id_siswa").
		Joins("LEFT JOIN kelas ON kelas.id_kelas = riwayat_presensi.id_kelas").
		Joins("LEFT JOIN tahun_ajaran ON tahun_ajaran.id_tahun_ajaran = riwayat_presensi.id_tahun_ajaran").
		Where("riwayat_presensi.id_kelas = ? AND riwayat_presensi.id_jadwal = ? AND DATE(riwayat_presensi.tanggal_absen) = ?", idKelas, idJadwal, tanggal).
		Order("siswa.nama_siswa ASC").
		Find(&results).Error
	return results, err
}

// UpdateRiwayatPresensi memperbarui data riwayat presensi berdasarkan ID
func UpdateRiwayatPresensi(id uint, updateMap map[string]interface{}) error {
	return config.DB.Model(&models.RiwayatPresensi{}).Where("id_riwayat_presensi = ?", id).Updates(updateMap).Error
}

// GetRiwayatPresensiByID mengembalikan satu record riwayat presensi
func GetRiwayatPresensiByID(id uint) (*models.RiwayatPresensi, error) {
	var riwayat models.RiwayatPresensi
	err := config.DB.First(&riwayat, id).Error
	if err != nil {
		return nil, err
	}
	return &riwayat, nil
}
