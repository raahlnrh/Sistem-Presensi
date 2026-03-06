package controllers

import (
	"net/http"
	"presensi-api/services"

	"github.com/gin-gonic/gin"
)

type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password"`
}

// LoginWeb — hanya admin dan guru yang diizinkan
func LoginWeb(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Username wajib diisi"})
		return
	}

	result, err := services.LoginWeb(req.Username, req.Password)
	if err != nil {
		status := http.StatusUnauthorized
		if err.Error() == "akses ditolak: hanya admin dan guru yang dapat login di website" {
			status = http.StatusForbidden
		}
		c.JSON(status, gin.H{"error": err.Error()})
		return
	}

	response := gin.H{
		"message":      "Login berhasil",
		"account_type": result.AccountType,
		"role":         result.RoleName,
		"data":         result.UserData,
	}

	if result.Profile != nil {
		response["profile"] = result.Profile
	}

	if result.Permissions != nil {
		response["permissions"] = result.Permissions
	}

	c.JSON(http.StatusOK, response)
}

// LoginAndroid — semua role diizinkan (user dengan username+password, siswa dengan NISN)
func LoginAndroid(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Username wajib diisi"})
		return
	}

	result, err := services.LoginAndroid(req.Username, req.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	response := gin.H{
		"message":      "Login berhasil",
		"account_type": result.AccountType,
		"role":         result.RoleName,
		"data":         result.UserData,
	}

	// Sertakan data profil (guru/siswa) jika tersedia
	if result.Profile != nil {
		response["profile"] = result.Profile
	}

	if result.Permissions != nil {
		response["permissions"] = result.Permissions
	}

	c.JSON(http.StatusOK, response)
}
