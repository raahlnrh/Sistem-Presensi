package services

import (
	"fmt"
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllKelas() ([]models.Kelas, error) {
	var data []models.Kelas
	err := config.DB.Find(&data).Error
	return data, err
}

func GetKelasByID(id uint) (models.Kelas, error) {
	var data models.Kelas
	err := config.DB.First(&data, id).Error
	return data, err
}

func CreateKelas(data models.Kelas) error {
	return config.DB.Create(&data).Error
}

func UpdateKelas(id uint, data models.Kelas) error {
	return config.DB.Model(&models.Kelas{}).Where("id_kelas = ?", id).Updates(data).Error
}

func DeleteKelas(id uint) error {
	return config.DB.Delete(&models.Kelas{}, id).Error
}

// PindahKelasKeGenap menyalin semua kelas dari semester Ganjil ke semester Genap.
// Duplikat (nama_kelas+jenjang sudah ada di Genap) akan di-skip.
// Data presensi NOT touched — hanya membuat kelas baru di genap.
// Mengembalikan jumlah kelas yang berhasil disalin.
func PindahKelasKeGenap(idGanjil, idGenap uint) (int, error) {
	// Validasi kedua tahun ajaran
	var taGanjil, taGenap models.TahunAjaran
	if err := config.DB.First(&taGanjil, idGanjil).Error; err != nil {
		return 0, fmt.Errorf("semester Ganjil tidak ditemukan")
	}
	if err := config.DB.First(&taGenap, idGenap).Error; err != nil {
		return 0, fmt.Errorf("semester Genap tidak ditemukan")
	}
	if taGanjil.Semester != "Ganjil" {
		return 0, fmt.Errorf("ID pertama bukan semester Ganjil")
	}
	if taGenap.Semester != "Genap" {
		return 0, fmt.Errorf("ID kedua bukan semester Genap")
	}

	// Ambil semua kelas di semester Ganjil
	var kelasGanjil []models.Kelas
	if err := config.DB.Where("id_tahun_ajaran = ?", idGanjil).Find(&kelasGanjil).Error; err != nil {
		return 0, fmt.Errorf("gagal mengambil data kelas Ganjil: %v", err)
	}
	if len(kelasGanjil) == 0 {
		return 0, fmt.Errorf("tidak ada kelas di semester Ganjil")
	}

	// Ambil kelas yang sudah ada di semester Genap untuk cek duplikat
	var kelasGenap []models.Kelas
	config.DB.Where("id_tahun_ajaran = ?", idGenap).Find(&kelasGenap)
	existingKeys := make(map[string]bool)
	for _, k := range kelasGenap {
		key := k.NamaKelas + "||" + k.Jenjang
		existingKeys[key] = true
	}

	tx := config.DB.Begin()
	copied := 0
	for _, k := range kelasGanjil {
		key := k.NamaKelas + "||" + k.Jenjang
		if existingKeys[key] {
			continue // skip duplikat
		}
		newKelas := models.Kelas{
			NamaKelas:     k.NamaKelas,
			Jenjang:       k.Jenjang,
			WaliKelas:     k.WaliKelas,
			IDTahunAjaran: idGenap,
		}
		if err := tx.Create(&newKelas).Error; err != nil {
			tx.Rollback()
			return 0, fmt.Errorf("gagal menyalin kelas '%s': %v", k.NamaKelas, err)
		}
		copied++
	}

	if err := tx.Commit().Error; err != nil {
		return 0, err
	}
	return copied, nil
}
