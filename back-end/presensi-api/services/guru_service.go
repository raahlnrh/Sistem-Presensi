package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllGuru() ([]models.Guru, error) {
	var guru []models.Guru
	err := config.DB.Find(&guru).Error
	return guru, err
}

func GetGuruByID(id uint) (models.Guru, error) {
	var guru models.Guru
	err := config.DB.First(&guru, id).Error
	return guru, err
}

func CreateGuru(data models.Guru) error {
	return config.DB.Create(&data).Error
}

func UpdateGuru(id uint, data models.Guru) error {
	return config.DB.Model(&models.Guru{}).Where("id_guru = ?", id).Updates(data).Error
}

func DeleteGuru(id uint) error {
	return config.DB.Delete(&models.Guru{}, id).Error
}
