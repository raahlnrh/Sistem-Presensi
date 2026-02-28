package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetJadwalPelajaran(c *gin.Context) {
	data, err := services.GetAllJadwalPelajaran()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetJadwalEnriched mengembalikan jadwal pelajaran dengan data relasi lengkap.
// Query params: id_kelas, id_guru, hari
func GetJadwalEnriched(c *gin.Context) {
	var idKelas, idGuru uint
	if v := c.Query("id_kelas"); v != "" {
		parsed, _ := strconv.Atoi(v)
		idKelas = uint(parsed)
	}
	if v := c.Query("id_guru"); v != "" {
		parsed, _ := strconv.Atoi(v)
		idGuru = uint(parsed)
	}
	hari := c.Query("hari")

	data, err := services.GetJadwalEnriched(idKelas, idGuru, hari)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetJadwalPelajaranByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetJadwalPelajaranByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Jadwal Pelajaran tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreateJadwalPelajaran(c *gin.Context) {
	var jadwal models.JadwalPelajaran
	if err := c.ShouldBindJSON(&jadwal); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreateJadwalPelajaran(jadwal); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Jadwal Pelajaran berhasil ditambahkan"})
}

func UpdateJadwalPelajaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var jadwal models.JadwalPelajaran
	if err := c.ShouldBindJSON(&jadwal); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdateJadwalPelajaran(uint(id), jadwal); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Jadwal Pelajaran berhasil diupdate"})
}

func DeleteJadwalPelajaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeleteJadwalPelajaran(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Jadwal Pelajaran berhasil dihapus"})
}
