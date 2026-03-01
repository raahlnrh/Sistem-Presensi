package controllers

import (
	"net/http"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

func GetPresensi(c *gin.Context) {
	data, err := services.GetAllPresensi()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetPresensiByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetPresensiByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Presensi tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetPresensiBySiswa(c *gin.Context) {
	idSiswa, _ := strconv.Atoi(c.Param("id_siswa"))
	data, err := services.GetPresensiBySiswa(uint(idSiswa))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreatePresensi(c *gin.Context) {
	var presensi models.Presensi
	if err := c.ShouldBindJSON(&presensi); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.CreatePresensi(presensi); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Presensi berhasil ditambahkan"})
}

func UpdatePresensi(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var presensi models.Presensi
	if err := c.ShouldBindJSON(&presensi); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdatePresensi(uint(id), presensi); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Presensi berhasil diupdate"})
}

func DeletePresensi(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := services.DeletePresensi(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Presensi berhasil dihapus"})
}

// =====================
// New Handlers
// =====================

// BukaPresensi: Admin/guru membuka sesi presensi untuk kelas + jadwal tertentu.
// Otomatis membuat record presensi "Belum Absen" untuk semua siswa di kelas tersebut.
// POST /api/presensi/buka
// Body: { "id_kelas": 1, "id_jadwal": 1, "batas_waktu_absen": "2026-02-25T15:00:00Z" }
func BukaPresensi(c *gin.Context) {
	var req struct {
		IDKelas         uint       `json:"id_kelas" binding:"required"`
		IDJadwal        uint       `json:"id_jadwal" binding:"required"`
		BatasWaktuAbsen *time.Time `json:"batas_waktu_absen"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	count, err := services.BukaPresensi(req.IDKelas, req.IDJadwal, req.BatasWaktuAbsen)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":      "Sesi presensi berhasil dibuka",
		"jumlah_siswa": count,
	})
}

// GetPresensiByKelasJadwal: Ambil daftar presensi berdasarkan kelas dan jadwal (untuk Android siswa).
// GET /api/presensi/kelas/:id_kelas/jadwal/:id_jadwal
func GetPresensiByKelasJadwal(c *gin.Context) {
	idKelas, _ := strconv.Atoi(c.Param("id_kelas"))
	idJadwal, _ := strconv.Atoi(c.Param("id_jadwal"))

	data, err := services.GetPresensiByKelasAndJadwal(uint(idKelas), uint(idJadwal))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// AbsenSiswa: Siswa melakukan presensi dari Android.
// PUT /api/presensi/siswa/:id_siswa/jadwal/:id_jadwal
// Body: { "status": "Hadir", "foto_absen": "...", "keterangan_absen": "..." }
func AbsenSiswa(c *gin.Context) {
	idSiswa, _ := strconv.Atoi(c.Param("id_siswa"))
	idJadwal, _ := strconv.Atoi(c.Param("id_jadwal"))

	var presensi models.Presensi
	if err := c.ShouldBindJSON(&presensi); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := services.AbsenSiswa(uint(idSiswa), uint(idJadwal), presensi); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Presensi siswa berhasil dicatat"})
}

// GetPresensiSesiSiswa: Ambil semua sesi presensi hari ini untuk siswa (aktif + riwayat).
// GET /api/presensi/sesi-siswa/:id_siswa
func GetPresensiSesiSiswa(c *gin.Context) {
	idSiswa, _ := strconv.Atoi(c.Param("id_siswa"))
	data, err := services.GetPresensiSesiSiswa(uint(idSiswa))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// CutoffPresensi: Mengubah semua siswa "Belum Absen" menjadi "Alpa" untuk sesi kelas + jadwal hari ini.
// POST /api/presensi/cutoff
// Body: { "id_kelas": 1, "id_jadwal": 1 }
func CutoffPresensi(c *gin.Context) {
	var req struct {
		IDKelas  uint `json:"id_kelas" binding:"required"`
		IDJadwal uint `json:"id_jadwal" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	jumlah, err := services.CutoffPresensi(req.IDKelas, req.IDJadwal)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":         "Cut-off presensi berhasil",
		"jumlah_diupdate": jumlah,
	})
}
