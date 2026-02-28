package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllInformasi() ([]models.Informasi, error) {
	var data []models.Informasi
	err := config.DB.Order("created_at DESC").Find(&data).Error
	return data, err
}

func GetInformasiByJenjang(jenjang string) ([]models.Informasi, error) {
	var data []models.Informasi
	err := config.DB.Where("target_jenjang = ?", jenjang).Order("created_at DESC").Find(&data).Error
	return data, err
}

func GetInformasiByID(id uint) (models.Informasi, error) {
	var data models.Informasi
	err := config.DB.First(&data, id).Error
	return data, err
}

func CreateInformasi(data models.Informasi) error {
	return config.DB.Create(&data).Error
}

func UpdateInformasi(id uint, data models.Informasi) error {
	return config.DB.Model(&models.Informasi{}).Where("id_informasi = ?", id).Updates(data).Error
}

func DeleteInformasi(id uint) error {
	return config.DB.Delete(&models.Informasi{}, id).Error
}
