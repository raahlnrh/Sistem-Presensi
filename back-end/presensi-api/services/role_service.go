package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllRole() ([]models.Role, error) {
	var roles []models.Role
	err := config.DB.Find(&roles).Error
	return roles, err
}

func GetRoleByID(id uint) (models.Role, error) {
	var role models.Role
	err := config.DB.First(&role, id).Error
	return role, err
}

func CreateRole(data models.Role) error {
	return config.DB.Create(&data).Error
}

func UpdateRole(id uint, data models.Role) error {
	return config.DB.Model(&models.Role{}).Where("id_role = ?", id).Updates(data).Error
}

func DeleteRole(id uint) error {
	return config.DB.Delete(&models.Role{}, id).Error
}

func GetRoleByName(name string) (models.Role, error) {
	var role models.Role
	err := config.DB.Where("LOWER(nama_role) = LOWER(?)", name).First(&role).Error
	return role, err
}
