package services

import (
	"errors"
	"presensi-api/config"
	"presensi-api/models"

	"golang.org/x/crypto/bcrypt"
)

func GetAllUsers() ([]models.User, error) {
	var users []models.User
	err := config.DB.Find(&users).Error
	// Kosongkan hash password agar tidak terekspos di response
	for i := range users {
		users[i].Password = ""
	}
	return users, err
}

func GetUserByID(id uint) (models.User, error) {
	var user models.User
	err := config.DB.First(&user, id).Error
	user.Password = ""
	return user, err
}

func CreateUser(data models.User) error {
	if data.Password == "" {
		return errors.New("password tidak boleh kosong")
	}
	hashed, err := bcrypt.GenerateFromPassword([]byte(data.Password), 12)
	if err != nil {
		return err
	}
	data.Password = string(hashed)
	return config.DB.Create(&data).Error
}

func UpdateUser(id uint, data models.User) error {
	updates := map[string]interface{}{
		"username": data.Username,
		"email":    data.Email,
		"role_id":  data.RoleID,
	}
	// Hanya hash & update password jika user mengisi field password
	if data.Password != "" {
		hashed, err := bcrypt.GenerateFromPassword([]byte(data.Password), 12)
		if err != nil {
			return err
		}
		updates["password"] = string(hashed)
	}
	return config.DB.Model(&models.User{}).Where("id = ?", id).Updates(updates).Error
}

func DeleteUser(id uint) error {
	return config.DB.Delete(&models.User{}, id).Error
}

func DeleteUserByUsername(username string) error {
	return config.DB.Where("username = ?", username).Delete(&models.User{}).Error
}
