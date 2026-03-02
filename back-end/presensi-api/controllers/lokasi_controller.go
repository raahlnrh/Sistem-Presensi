package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

// GetLokasi: Ambil semua keterangan absen lokasi
func GetLokasi(c *gin.Context) {
	data, err := services.GetAllKeteranganAbsenLokasi()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetLokasiByID: Ambil keterangan absen lokasi berdasarkan ID
func GetLokasiByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetKeteranganAbsenLokasiByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Lokasi tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

// CreateLokasi: Tambah lokasi baru
func CreateLokasi(c *gin.Context) {
	var lokasi models.KeteranganAbsenLokasi
	if err := c.ShouldBindJSON(&lokasi); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreateKeteranganAbsenLokasi(lokasi); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Lokasi berhasil ditambahkan"})
}

// UpdateLokasi: Update lokasi
func UpdateLokasi(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var lokasi models.KeteranganAbsenLokasi
	if err := c.ShouldBindJSON(&lokasi); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdateKeteranganAbsenLokasi(uint(id), lokasi); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Lokasi berhasil diupdate"})
}

// DeleteLokasi: Hapus lokasi
func DeleteLokasi(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeleteKeteranganAbsenLokasi(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Lokasi berhasil dihapus"})
}

// ValidasiLokasiHandler: Cek apakah koordinat dalam radius lokasi sekolah
// POST /api/lokasi/validasi
// Body: { "latitude": -8.xxx, "longitude": 115.xxx }
func ValidasiLokasiHandler(c *gin.Context) {
	var req struct {
		Latitude  float64 `json:"latitude" binding:"required"`
		Longitude float64 `json:"longitude" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	valid, idLokasi, namaLokasi, err := services.ValidasiLokasi(req.Latitude, req.Longitude)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"valid":              valid,
		"id_keterangan_absen": idLokasi,
		"nama_keterangan":    namaLokasi,
		"message": func() string {
			if valid {
				return "Lokasi valid, presensi diizinkan"
			}
			return "Anda berada di luar area sekolah, presensi tidak diizinkan"
		}(),
	})
}
