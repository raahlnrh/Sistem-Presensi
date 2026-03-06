package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetJamPelajaran(c *gin.Context) {
	data, err := services.GetAllJamPelajaran()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetJamPelajaranByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetJamPelajaranByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Jam Pelajaran tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreateJamPelajaran(c *gin.Context) {
	var jam models.JamPelajaran
	if err := c.ShouldBindJSON(&jam); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreateJamPelajaran(jam); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Jam Pelajaran berhasil ditambahkan"})
}

func UpdateJamPelajaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var jam models.JamPelajaran
	if err := c.ShouldBindJSON(&jam); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdateJamPelajaran(uint(id), jam); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Jam Pelajaran berhasil diupdate"})
}

func DeleteJamPelajaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeleteJamPelajaran(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Jam Pelajaran berhasil dihapus"})
}

// BulkReplaceJamPelajaran replaces all jam_pelajaran with the provided list
func BulkReplaceJamPelajaran(c *gin.Context) {
	var items []models.JamPelajaran
	if err := c.ShouldBindJSON(&items); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if len(items) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Data tidak boleh kosong"})
		return
	}
	if err := services.BulkReplaceJamPelajaran(items); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Jam Pelajaran berhasil diperbarui secara massal"})
}
