package controllers

import (
	"net/http"
	"presensi-api/services"
	"strconv"

	"github.com/gin-gonic/gin"
)

// GetSiswaByKelas mengembalikan daftar siswa berdasarkan kelas
func GetSiswaByKelas(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id_kelas"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID kelas tidak valid"})
		return
	}
	data, err := services.GetSiswaByKelas(uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetRiwayatKelasBySiswa mengembalikan riwayat kelas untuk siswa tertentu
func GetRiwayatKelasBySiswa(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id_siswa"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID siswa tidak valid"})
		return
	}
	data, err := services.GetRiwayatKelasBySiswa(uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetRiwayatPresensiBySiswa mengembalikan arsip presensi siswa lama
func GetRiwayatPresensiBySiswa(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id_siswa"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID siswa tidak valid"})
		return
	}
	data, err := services.GetRiwayatPresensiBySiswa(uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetRiwayatPresensiByTahunAjaran mengembalikan arsip presensi berdasarkan tahun ajaran
func GetRiwayatPresensiByTahunAjaran(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id_tahun_ajaran"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tahun ajaran tidak valid"})
		return
	}
	data, err := services.GetRiwayatPresensiByTahunAjaran(uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// RekapRiwayatPresensi mengembalikan rekap arsip presensi (jumlah per status)
func RekapRiwayatPresensi(c *gin.Context) {
	idSiswaStr := c.Query("id_siswa")
	idTAStr := c.Query("id_tahun_ajaran")

	var idSiswa, idTA uint
	if idSiswaStr != "" {
		if v, err := strconv.Atoi(idSiswaStr); err == nil {
			idSiswa = uint(v)
		}
	}
	if idTAStr != "" {
		if v, err := strconv.Atoi(idTAStr); err == nil {
			idTA = uint(v)
		}
	}

	data, err := services.RekapRiwayatPresensi(idSiswa, idTA)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// ProsesKenaikanKelas memproses kenaikan kelas untuk siswa-siswa yang dipilih
func ProsesKenaikanKelas(c *gin.Context) {
	var req services.KenaikanKelasRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Format data tidak valid"})
		return
	}

	if req.IDKelasBaru == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Kelas tujuan wajib dipilih"})
		return
	}

	if len(req.IDSiswaList) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Pilih minimal satu siswa"})
		return
	}

	if err := services.ProsesKenaikanKelas(req); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Kenaikan kelas berhasil diproses"})
}
