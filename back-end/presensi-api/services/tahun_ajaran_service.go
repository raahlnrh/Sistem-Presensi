package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllTahunAjaran() ([]models.TahunAjaran, error) {
	var data []models.TahunAjaran
	err := config.DB.Find(&data).Error
	return data, err
}

func GetTahunAjaranByID(id uint) (models.TahunAjaran, error) {
	var data models.TahunAjaran
	err := config.DB.First(&data, id).Error
	return data, err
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
