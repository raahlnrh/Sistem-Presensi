package services

import (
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
