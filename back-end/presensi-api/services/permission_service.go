package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllPermission() ([]models.Permission, error) {
	var permissions []models.Permission
	err := config.DB.Find(&permissions).Error
	return permissions, err
}

func GetPermissionByID(id uint) (models.Permission, error) {
	var permission models.Permission
	err := config.DB.First(&permission, id).Error
	return permission, err
}

func CreatePermission(data models.Permission) error {
	return config.DB.Create(&data).Error
}

func UpdatePermission(id uint, data models.Permission) error {
	return config.DB.Model(&models.Permission{}).Where("id_permission = ?", id).Updates(data).Error
}

func DeletePermission(id uint) error {
	return config.DB.Delete(&models.Permission{}, id).Error
}

// GetPermissionsByRole mendapatkan semua permission untuk suatu role
func GetPermissionsByRole(roleID uint) ([]models.Permission, error) {
	var permissions []models.Permission
	err := config.DB.
		Joins("JOIN role_permission ON permission.id_permission = role_permission.id_permission").
		Where("role_permission.id_role = ?", roleID).
		Find(&permissions).Error
	return permissions, err
}

// GetRolePermissions mendapatkan semua role_permission records beserta relasi
func GetRolePermissions(roleID uint) ([]models.RolePermission, error) {
	var rolePerms []models.RolePermission
	err := config.DB.
		Preload("Permission").
		Where("id_role = ?", roleID).
		Find(&rolePerms).Error
	return rolePerms, err
}

// AssignPermissionToRole menambah permission ke role
func AssignPermissionToRole(roleID, permissionID uint) error {
	// Cek apakah sudah ada
	var existing models.RolePermission
	if err := config.DB.Where("id_role = ? AND id_permission = ?", roleID, permissionID).First(&existing).Error; err == nil {
		// Sudah ada, return tanpa error
		return nil
	}

	rp := models.RolePermission{
		IDRole:       roleID,
		IDPermission: permissionID,
	}
	return config.DB.Create(&rp).Error
}

// RemovePermissionFromRole menghapus permission dari role
func RemovePermissionFromRole(roleID, permissionID uint) error {
	return config.DB.Where("id_role = ? AND id_permission = ?", roleID, permissionID).Delete(&models.RolePermission{}).Error
}

// AssignMultiplePermissionsToRole assign multiple permissions sekaligus
func AssignMultiplePermissionsToRole(roleID uint, permissionIDs []uint) error {
	// Hapus semua existing permissions untuk role ini
	if err := config.DB.Where("id_role = ?", roleID).Delete(&models.RolePermission{}).Error; err != nil {
		return err
	}

	// Tambah permissions baru
	for _, permID := range permissionIDs {
		rp := models.RolePermission{
			IDRole:       roleID,
			IDPermission: permID,
		}
		if err := config.DB.Create(&rp).Error; err != nil {
			return err
		}
	}

	return nil
}

// PermissionInput untuk sync permissions
type PermissionInput struct {
	NamaPermission string `json:"nama_permission"`
	Deskripsi      string `json:"deskripsi"`
}

// SyncPermissions akan membuat permission baru jika belum ada di database
// Mengembalikan daftar semua permissions setelah sync
func SyncPermissions(inputs []PermissionInput) ([]models.Permission, error) {
	for _, input := range inputs {
		var existing models.Permission
		err := config.DB.Where("nama_permission = ?", input.NamaPermission).First(&existing).Error
		if err != nil {
			// Permission belum ada, buat baru
			newPerm := models.Permission{
				NamaPermission: input.NamaPermission,
				Deskripsi:      input.Deskripsi,
			}
			if createErr := config.DB.Create(&newPerm).Error; createErr != nil {
				return nil, createErr
			}
		}
	}

	// Kembalikan semua permissions
	return GetAllPermission()
}
