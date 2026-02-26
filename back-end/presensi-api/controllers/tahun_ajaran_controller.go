package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetTahunAjaran(c *gin.Context) {
	data, err := services.GetAllTahunAjaran()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetTahunAjaranByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetTahunAjaranByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Tahun Ajaran tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreateTahunAjaran(c *gin.Context) {
	var tahunAjaran models.TahunAjaran
	if err := c.ShouldBindJSON(&tahunAjaran); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreateTahunAjaran(tahunAjaran); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Tahun Ajaran berhasil ditambahkan"})
}

func UpdateTahunAjaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var tahunAjaran models.TahunAjaran
	if err := c.ShouldBindJSON(&tahunAjaran); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdateTahunAjaran(uint(id), tahunAjaran); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Tahun Ajaran berhasil diupdate"})
}

func DeleteTahunAjaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeleteTahunAjaran(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Tahun Ajaran berhasil dihapus"})
}
