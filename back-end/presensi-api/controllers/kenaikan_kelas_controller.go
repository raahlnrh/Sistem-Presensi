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

// GetRiwayatPresensiByKelas mengembalikan arsip presensi berdasarkan kelas
func GetRiwayatPresensiByKelas(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id_kelas"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID kelas tidak valid"})
		return
	}
	data, err := services.GetRiwayatPresensiByKelas(uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetRiwayatPresensiFiltered mengembalikan arsip presensi dengan filter fleksibel
func GetRiwayatPresensiFiltered(c *gin.Context) {
	var idSiswa, idKelas, idTahunAjaran uint
	semester := c.Query("semester")

	if v := c.Query("id_siswa"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			idSiswa = uint(n)
		}
	}
	if v := c.Query("id_kelas"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			idKelas = uint(n)
		}
	}
	if v := c.Query("id_tahun_ajaran"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			idTahunAjaran = uint(n)
		}
	}

	data, err := services.GetRiwayatPresensiFiltered(idSiswa, idKelas, idTahunAjaran, semester)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetRiwayatPresensiSesi mengembalikan daftar sesi presensi yang sudah diarsipkan
// GET /api/riwayat-presensi/sesi?id_kelas=&id_tahun_ajaran=
func GetRiwayatPresensiSesi(c *gin.Context) {
	var idKelas, idTahunAjaran uint

	if v := c.Query("id_kelas"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			idKelas = uint(n)
		}
	}
	if v := c.Query("id_tahun_ajaran"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			idTahunAjaran = uint(n)
		}
	}

	data, err := services.GetRiwayatPresensiSesi(idKelas, idTahunAjaran)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetRiwayatPresensiSesiDetail mengembalikan detail presensi untuk sesi tertentu
// GET /api/riwayat-presensi/sesi/:id_kelas/:id_jadwal/:tanggal
func GetRiwayatPresensiSesiDetail(c *gin.Context) {
	idKelas, err := strconv.Atoi(c.Param("id_kelas"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID kelas tidak valid"})
		return
	}
	idJadwal, err := strconv.Atoi(c.Param("id_jadwal"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID jadwal tidak valid"})
		return
	}
	tanggal := c.Param("tanggal")
	if tanggal == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tanggal tidak valid"})
		return
	}

	data, err := services.GetRiwayatPresensiSesiDetail(uint(idKelas), uint(idJadwal), tanggal)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// UpdateRiwayatPresensi memperbarui data riwayat presensi berdasarkan ID
// PUT /api/riwayat-presensi/:id
func UpdateRiwayatPresensi(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID tidak valid"})
		return
	}

	// Parse sebagai map agar bisa membedakan field yang dikirim vs tidak dikirim
	var rawJSON map[string]interface{}
	if err := c.ShouldBindJSON(&rawJSON); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Bangun map update hanya dari field yang memang dikirim
	updateMap := map[string]interface{}{}
	if v, ok := rawJSON["status"]; ok {
		updateMap["status"] = v
	}
	if v, ok := rawJSON["keterangan_absen"]; ok {
		updateMap["keterangan_absen"] = v
	}
	if v, ok := rawJSON["alasan_penolakan"]; ok {
		updateMap["alasan_penolakan"] = v
	}

	if len(updateMap) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tidak ada field yang di-update"})
		return
	}

	if err := services.UpdateRiwayatPresensi(uint(id), updateMap); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Riwayat presensi berhasil diupdate"})
}
