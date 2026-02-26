package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllJadwalPelajaran() ([]models.JadwalPelajaran, error) {
	var data []models.JadwalPelajaran
	err := config.DB.Find(&data).Error
	return data, err
}

func GetJadwalPelajaranByID(id uint) (models.JadwalPelajaran, error) {
	var data models.JadwalPelajaran
	err := config.DB.First(&data, id).Error
	return data, err
}

func CreateJadwalPelajaran(data models.JadwalPelajaran) error {
	return config.DB.Create(&data).Error
}

func UpdateJadwalPelajaran(id uint, data models.JadwalPelajaran) error {
	return config.DB.Model(&models.JadwalPelajaran{}).Where("id_jadwal = ?", id).Updates(data).Error
}

func DeleteJadwalPelajaran(id uint) error {
	return config.DB.Delete(&models.JadwalPelajaran{}, id).Error
}
