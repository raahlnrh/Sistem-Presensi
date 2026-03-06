package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetPermission(c *gin.Context) {
	data, err := services.GetAllPermission()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetPermissionByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetPermissionByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Permission tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreatePermission(c *gin.Context) {
	var permission models.Permission
	if err := c.ShouldBindJSON(&permission); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreatePermission(permission); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Permission berhasil ditambahkan"})
}

func UpdatePermission(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var permission models.Permission
	if err := c.ShouldBindJSON(&permission); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdatePermission(uint(id), permission); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Permission berhasil diupdate"})
}

func DeletePermission(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeletePermission(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Permission berhasil dihapus"})
}

// GetRolePermissions mendapatkan semua permission untuk suatu role
func GetRolePermissions(c *gin.Context) {
	roleID, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetRolePermissions(uint(roleID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// AssignPermissionsToRole assign multiple permissions ke role
func AssignPermissionsToRole(c *gin.Context) {
	roleID, _ := strconv.Atoi(c.Param("id"))

	var req struct {
		PermissionIDs []uint `json:"permission_ids" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := services.AssignMultiplePermissionsToRole(uint(roleID), req.PermissionIDs); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Permissions berhasil di-assign ke role"})
}

// RemovePermissionFromRole menghapus satu permission dari role
func RemovePermissionFromRole(c *gin.Context) {
	roleID, _ := strconv.Atoi(c.Param("id"))
	permissionID, _ := strconv.Atoi(c.Param("permissionId"))

	if err := services.RemovePermissionFromRole(uint(roleID), uint(permissionID)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Permission berhasil dihapus dari role"})
}

// GetPermissionsByRole mendapatkan daftar permission untuk suatu role
func GetPermissionsByRole(c *gin.Context) {
	roleID, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetPermissionsByRole(uint(roleID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// SyncPermissions membuat permission baru yang belum ada di database
// Fitur auto-registration: frontend mengirim daftar permissions yang dibutuhkan
func SyncPermissions(c *gin.Context) {
	var req struct {
		Permissions []services.PermissionInput `json:"permissions" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	data, err := services.SyncPermissions(req.Permissions)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}
