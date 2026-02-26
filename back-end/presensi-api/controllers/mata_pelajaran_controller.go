package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetMataPelajaran(c *gin.Context) {
	data, err := services.GetAllMataPelajaran()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetMataPelajaranByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetMataPelajaranByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Mata Pelajaran tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreateMataPelajaran(c *gin.Context) {
	var mapel models.MataPelajaran
	if err := c.ShouldBindJSON(&mapel); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreateMataPelajaran(mapel); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Mata Pelajaran berhasil ditambahkan"})
}

func UpdateMataPelajaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var mapel models.MataPelajaran
	if err := c.ShouldBindJSON(&mapel); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdateMataPelajaran(uint(id), mapel); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Mata Pelajaran berhasil diupdate"})
}

func DeleteMataPelajaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeleteMataPelajaran(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Mata Pelajaran berhasil dihapus"})
}
