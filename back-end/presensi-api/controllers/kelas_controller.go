package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetKelas(c *gin.Context) {
	data, err := services.GetAllKelas()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetKelasByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetKelasByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Kelas tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreateKelas(c *gin.Context) {
	var kelas models.Kelas
	if err := c.ShouldBindJSON(&kelas); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreateKelas(kelas); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Kelas berhasil ditambahkan"})
}

func UpdateKelas(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var kelas models.Kelas
	if err := c.ShouldBindJSON(&kelas); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdateKelas(uint(id), kelas); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Kelas berhasil diupdate"})
}

func DeleteKelas(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeleteKelas(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Kelas berhasil dihapus"})
}

// PindahSemesterGenap menyalin semua kelas dari semester Ganjil ke semester Genap.
// Kelas yang sudah ada di Genap akan di-skip. Data presensi tidak tersentuh.
func PindahSemesterGenap(c *gin.Context) {
	var input struct {
		IDTahunAjaranGanjil uint `json:"id_tahun_ajaran_ganjil"`
		IDTahunAjaranGenap  uint `json:"id_tahun_ajaran_genap"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if input.IDTahunAjaranGanjil == 0 || input.IDTahunAjaranGenap == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tahun ajaran Ganjil dan Genap wajib diisi"})
		return
	}
	copied, err := services.PindahKelasKeGenap(input.IDTahunAjaranGanjil, input.IDTahunAjaranGenap)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{
		"message":        "Kelas berhasil disalin ke semester Genap",
		"jumlah_disalin": copied,
	})
}
