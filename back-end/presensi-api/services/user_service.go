package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllUsers() ([]models.User, error) {
	var users []models.User
	err := config.DB.Find(&users).Error
	return users, err
}

func GetUserByID(id uint) (models.User, error) {
	var user models.User
	err := config.DB.First(&user, id).Error
	return user, err
}

func CreateUser(data models.User) error {
	return config.DB.Create(&data).Error
}

func UpdateUser(id uint, data models.User) error {
	return config.DB.Model(&models.User{}).Where("id = ?", id).Updates(data).Error
}

func DeleteUser(id uint) error {
	return config.DB.Delete(&models.User{}, id).Error
}
