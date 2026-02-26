package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllSiswa() ([]models.Siswa, error) {
	var siswa []models.Siswa
	err := config.DB.Find(&siswa).Error
	return siswa, err
}

func GetSiswaByID(id uint) (models.Siswa, error) {
	var siswa models.Siswa
	err := config.DB.First(&siswa, id).Error
	return siswa, err
}

func CreateSiswa(data models.Siswa) error {
	return config.DB.Create(&data).Error
}

func UpdateSiswa(id uint, data models.Siswa) error {
	return config.DB.Model(&models.Siswa{}).Where("id_siswa = ?", id).Updates(data).Error
}

func DeleteSiswa(id uint) error {
	return config.DB.Delete(&models.Siswa{}, id).Error
}
