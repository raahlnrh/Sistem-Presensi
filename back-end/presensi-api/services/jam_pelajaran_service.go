package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllJamPelajaran() ([]models.JamPelajaran, error) {
	var data []models.JamPelajaran
	err := config.DB.Find(&data).Error
	return data, err
}

func GetJamPelajaranByID(id uint) (models.JamPelajaran, error) {
	var data models.JamPelajaran
	err := config.DB.First(&data, id).Error
	return data, err
}

func CreateJamPelajaran(data models.JamPelajaran) error {
	return config.DB.Create(&data).Error
}

func UpdateJamPelajaran(id uint, data models.JamPelajaran) error {
	return config.DB.Model(&models.JamPelajaran{}).Where("id_jam = ?", id).Updates(data).Error
}

func DeleteJamPelajaran(id uint) error {
	return config.DB.Delete(&models.JamPelajaran{}, id).Error
}
