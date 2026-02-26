package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllMataPelajaran() ([]models.MataPelajaran, error) {
	var data []models.MataPelajaran
	err := config.DB.Find(&data).Error
	return data, err
}

func GetMataPelajaranByID(id uint) (models.MataPelajaran, error) {
	var data models.MataPelajaran
	err := config.DB.First(&data, id).Error
	return data, err
}

func CreateMataPelajaran(data models.MataPelajaran) error {
	return config.DB.Create(&data).Error
}

func UpdateMataPelajaran(id uint, data models.MataPelajaran) error {
	return config.DB.Model(&models.MataPelajaran{}).Where("id_mapel = ?", id).Updates(data).Error
}

func DeleteMataPelajaran(id uint) error {
	return config.DB.Delete(&models.MataPelajaran{}, id).Error
}
