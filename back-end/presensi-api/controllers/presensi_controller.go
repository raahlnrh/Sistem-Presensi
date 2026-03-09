package controllers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"presensi-api/models"
	"presensi-api/services"
	"strconv"
	"strings"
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

// GetPresensiAktif: Ambil sesi presensi yang masih aktif (batas_waktu_absen > now atau hari ini).
// GET /api/presensi/aktif
func GetPresensiAktif(c *gin.Context) {
	data, err := services.GetPresensiAktif()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// GetPresensiSelesai: Ambil sesi presensi yang sudah selesai (batas_waktu_absen <= now atau tanggal lampau).
// GET /api/presensi/selesai
func GetPresensiSelesai(c *gin.Context) {
	data, err := services.GetPresensiSelesai()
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
	if v, ok := rawJSON["foto_absen"]; ok {
		updateMap["foto_absen"] = v
	}
	if v, ok := rawJSON["surat_izin"]; ok {
		updateMap["surat_izin"] = v
	}

	if len(updateMap) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tidak ada field yang di-update"})
		return
	}

	if err := services.UpdatePresensiMap(uint(id), updateMap); err != nil {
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

// UpdateBatasWaktuSesi: Update batas_waktu_absen untuk seluruh siswa dalam satu sesi.
// PUT /api/presensi/sesi/batas-waktu
func UpdateBatasWaktuSesi(c *gin.Context) {
	var req struct {
		IDKelas    uint       `json:"id_kelas" binding:"required"`
		IDJadwal   uint       `json:"id_jadwal" binding:"required"`
		Tanggal    string     `json:"tanggal" binding:"required"`
		BatasWaktu *time.Time `json:"batas_waktu_absen"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := services.UpdateBatasWaktuSesi(req.IDKelas, req.IDJadwal, req.Tanggal, req.BatasWaktu); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Batas waktu berhasil diperbarui"})
}

// BukaPresensi: Admin/guru membuka sesi presensi untuk kelas + jadwal tertentu.
// Otomatis membuat record presensi "Belum Absen" untuk semua siswa di kelas tersebut.
// POST /api/presensi/buka
// Body: { "id_kelas": 1, "id_jadwal": 1, "batas_waktu_absen": "2026-02-25T15:00:00Z" }
func BukaPresensi(c *gin.Context) {
	var req struct {
		IDKelas           uint       `json:"id_kelas" binding:"required"`
		IDJadwal          uint       `json:"id_jadwal" binding:"required"`
		BatasWaktuAbsen   *time.Time `json:"batas_waktu_absen"`
		IDKeteranganAbsen *uint      `json:"id_keterangan_absen"`
		DiluarJadwal      bool       `json:"diluar_jadwal"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	count, err := services.BukaPresensi(req.IDKelas, req.IDJadwal, req.BatasWaktuAbsen, req.IDKeteranganAbsen, req.DiluarJadwal)
	if err != nil {
		// Jika sesi sudah pernah dibuka, kembalikan 409 Conflict
		if err.Error() == "sesi presensi untuk jadwal ini pada hari ini sudah dibuka sebelumnya" {
			c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
			return
		}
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
	tanggal := c.Query("tanggal")

	data, err := services.GetPresensiByKelasAndJadwal(uint(idKelas), uint(idJadwal), tanggal)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

// handlePresensiFileUpload menangani upload file foto/surat untuk presensi.
// Menyimpan file ke folder uploads/<subfolder>/ dan mengembalikan path relatif.
func handlePresensiFileUpload(c *gin.Context, fieldName, subfolder string, idSiswa, idJadwal int) (string, error) {
	file, header, err := c.Request.FormFile(fieldName)
	if err != nil {
		// File tidak dikirim — bukan error
		return "", nil
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	allowed := map[string]bool{".jpg": true, ".jpeg": true, ".png": true}
	if !allowed[ext] {
		return "", fmt.Errorf("format file tidak didukung: %s. Gunakan JPG/JPEG/PNG", ext)
	}

	now := time.Now()
	fileName := fmt.Sprintf("%s_%d_%d_%s%s",
		subfolder,
		idSiswa,
		idJadwal,
		now.Format("20060102_150405"),
		ext,
	)

	uploadDir := filepath.Join("uploads", subfolder)
	if mkErr := os.MkdirAll(uploadDir, 0755); mkErr != nil {
		return "", fmt.Errorf("gagal membuat folder upload")
	}

	fileBytes := make([]byte, header.Size)
	if _, readErr := file.Read(fileBytes); readErr != nil {
		return "", fmt.Errorf("gagal membaca file")
	}

	destPath := filepath.Join(uploadDir, fileName)
	if writeErr := os.WriteFile(destPath, fileBytes, 0644); writeErr != nil {
		return "", fmt.Errorf("gagal menyimpan file")
	}

	// Kembalikan path relatif yang bisa diakses via /uploads/...
	return filepath.ToSlash(destPath), nil
}

// AbsenSiswa: Siswa melakukan presensi dari Android.
// PUT /api/presensi/siswa/:id_siswa/jadwal/:id_jadwal
// Body: multipart/form-data dengan field: status, keterangan_absen, foto_absen (file), surat_izin (file), latitude, longitude
func AbsenSiswa(c *gin.Context) {
	idSiswa, _ := strconv.Atoi(c.Param("id_siswa"))
	idJadwal, _ := strconv.Atoi(c.Param("id_jadwal"))

	// Baca field form
	status := c.PostForm("status")
	keteranganAbsen := c.PostForm("keterangan_absen")
	latStr := c.PostForm("latitude")
	lonStr := c.PostForm("longitude")

	var latitude, longitude float64
	if latStr != "" {
		latitude, _ = strconv.ParseFloat(latStr, 64)
	}
	if lonStr != "" {
		longitude, _ = strconv.ParseFloat(lonStr, 64)
	}

	// Upload foto absen
	fotoPath, fotoErr := handlePresensiFileUpload(c, "foto_absen", "foto_absen", idSiswa, idJadwal)
	if fotoErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": fotoErr.Error()})
		return
	}

	// Upload surat izin (opsional)
	suratPath, suratErr := handlePresensiFileUpload(c, "surat_izin", "surat_izin", idSiswa, idJadwal)
	if suratErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": suratErr.Error()})
		return
	}

	var idKeteranganAbsen *uint

	// Validasi lokasi jika status Hadir dan koordinat dikirim
	if status == "Hadir" && (latitude != 0 || longitude != 0) {
		// Cek apakah presensi ini memiliki lokasi terikat (di dalam sekolah)
		existing, err := services.GetPresensiBySiswaAndJadwalToday(uint(idSiswa), uint(idJadwal))
		if err == nil && existing.IDKeteranganAbsen != nil {
			// Validasi lokasi terhadap lokasi spesifik yang dipilih saat buka presensi
			valid, _, _, valErr := services.ValidasiLokasiByID(latitude, longitude, *existing.IDKeteranganAbsen)
			if valErr != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal validasi lokasi: " + valErr.Error()})
				return
			}
			if !valid {
				c.JSON(http.StatusForbidden, gin.H{
					"error": "Presensi ditolak: Anda berada di luar area sekolah",
				})
				return
			}
			idKeteranganAbsen = existing.IDKeteranganAbsen
		}
		// Jika id_keterangan_absen null (di luar), tidak perlu validasi lokasi
	}

	presensi := models.Presensi{
		Status:            status,
		FotoAbsen:         fotoPath,
		KeteranganAbsen:   keteranganAbsen,
		SuratIzin:         suratPath,
		IDKeteranganAbsen: idKeteranganAbsen,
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

// DeleteSesiPresensi: Menghapus semua record presensi untuk sesi kelas + jadwal + tanggal tertentu.
// DELETE /api/presensi/sesi
// Body: { "id_kelas": 1, "id_jadwal": 1, "tanggal": "2026-03-01" }
func DeleteSesiPresensi(c *gin.Context) {
	var req struct {
		IDKelas  uint   `json:"id_kelas" binding:"required"`
		IDJadwal uint   `json:"id_jadwal" binding:"required"`
		Tanggal  string `json:"tanggal" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	jumlah, err := services.DeleteSesiPresensi(req.IDKelas, req.IDJadwal, req.Tanggal)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":        "Sesi presensi berhasil dihapus",
		"jumlah_dihapus": jumlah,
	})
}
