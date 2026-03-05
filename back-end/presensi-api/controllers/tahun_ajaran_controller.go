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

// CreateTahunAjaran otomatis membuat 2 record (Ganjil + Genap)
func CreateTahunAjaran(c *gin.Context) {
	var input struct {
		TahunMulai   int    `json:"tahun_mulai"`
		TahunSelesai int    `json:"tahun_selesai"`
		Status       string `json:"status"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.TahunSelesai <= input.TahunMulai {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tahun selesai harus lebih besar dari tahun mulai"})
		return
	}
	if input.Status == "" {
		input.Status = "Aktif"
	}

	result, err := services.CreateTahunAjaranPair(input.TahunMulai, input.TahunSelesai, input.Status)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{
		"message": "Tahun Ajaran berhasil ditambahkan (Ganjil & Genap)",
		"data":    result,
	})
}

func UpdateTahunAjaran(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var tahunAjaran models.TahunAjaran
	if err := c.ShouldBindJSON(&tahunAjaran); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if tahunAjaran.TahunSelesai <= tahunAjaran.TahunMulai {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tahun selesai harus lebih besar dari tahun mulai"})
		return
	}
	// Cek duplikat saat update
	exists, err := services.CheckDuplicateTahunAjaran(tahunAjaran.TahunMulai, tahunAjaran.TahunSelesai, tahunAjaran.Semester, uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	if exists {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tahun ajaran dengan kombinasi tahun dan semester ini sudah ada"})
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

// AktifkanSemesterGenap mengaktifkan semester Genap dan otomatis
// menonaktifkan semester Ganjil pada tahun ajaran yang sama.
func AktifkanSemesterGenap(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil || id <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}
	if err := services.AktifkanSemesterGenapService(uint(id)); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Semester Genap berhasil diaktifkan dan Ganjil dinonaktifkan"})
}
