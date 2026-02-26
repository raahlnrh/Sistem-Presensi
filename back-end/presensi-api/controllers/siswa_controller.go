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

// parseSiswaForm membaca field form dari multipart/form-data
func parseSiswaForm(c *gin.Context) models.Siswa {
	idKelasStr := strings.TrimSpace(c.PostForm("id_kelas"))
	var idKelas uint
	if idKelasStr != "" {
		if parsed, err := strconv.Atoi(idKelasStr); err == nil {
			idKelas = uint(parsed)
		}
	}
	return models.Siswa{
		NISN:               strings.TrimSpace(c.PostForm("nisn")),
		NamaSiswa:          strings.TrimSpace(c.PostForm("nama_siswa")),
		NoOrangTua:         strings.TrimSpace(c.PostForm("no_orangtua")),
		JenisKelamin:       strings.TrimSpace(c.PostForm("jenis_kelamin")),
		TempatLahir:        strings.TrimSpace(c.PostForm("tempat_lahir")),
		Alamat:             strings.TrimSpace(c.PostForm("alamat")),
		NamaOrangTua:       strings.TrimSpace(c.PostForm("nama_orangtua")),
		PekerjaanOrangTua:  strings.TrimSpace(c.PostForm("pekerjaan_orangtua")),
		PendidikanOrangTua: strings.TrimSpace(c.PostForm("pendidikan_orangtua")),
		IDKelas:            idKelas,
	}
}

// handleFotoUpload menangani upload foto siswa (JPG/JPEG saja).
// Mengembalikan nama file baru dan error.
// namaSiswa dan nisn digunakan untuk memberi nama file yang mudah dicari.
func handleFotoUpload(c *gin.Context, namaSiswa, nisn string) (string, error) {
	file, header, err := c.Request.FormFile("foto_siswa")
	if err != nil {
		// Tidak ada file yang diunggah — bukan error
		return "", nil
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(header.Filename))
	if ext != ".jpg" && ext != ".jpeg" {
		return "", fmt.Errorf("format foto tidak didukung. Hanya JPG/JPEG yang diizinkan")
	}

	// Rename: foto_siswa_<nisn>_<slug_nama>_<timestamp>.jpg
	now := time.Now()
	slug := slugify(namaSiswa)
	nisnSlug := slugify(nisn)
	fileName := fmt.Sprintf("siswa_%s_%s_%s.jpg",
		nisnSlug,
		slug,
		now.Format("20060102_150405"),
	)

	uploadDir := "uploads/foto_siswa"
	if mkErr := os.MkdirAll(uploadDir, 0755); mkErr != nil {
		return "", fmt.Errorf("gagal membuat folder upload")
	}

	fileBytes := make([]byte, header.Size)
	if _, readErr := file.Read(fileBytes); readErr != nil {
		return "", fmt.Errorf("gagal membaca file foto")
	}

	destPath := filepath.Join(uploadDir, fileName)
	if writeErr := os.WriteFile(destPath, fileBytes, 0644); writeErr != nil {
		return "", fmt.Errorf("gagal menyimpan foto")
	}

	return fileName, nil
}

func GetSiswa(c *gin.Context) {
	data, err := services.GetAllSiswa()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetSiswaByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetSiswaByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Siswa tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreateSiswa(c *gin.Context) {
	siswa := parseSiswaForm(c)

	if siswa.NISN == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "NISN tidak boleh kosong"})
		return
	}
	if siswa.NamaSiswa == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nama siswa tidak boleh kosong"})
		return
	}

	// Handle upload foto
	fotoName, uploadErr := handleFotoUpload(c, siswa.NamaSiswa, siswa.NISN)
	if uploadErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": uploadErr.Error()})
		return
	}
	siswa.FotoSiswa = fotoName

	if err := services.CreateSiswa(siswa); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Siswa berhasil ditambahkan"})
}

func UpdateSiswa(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	// Ambil data lama untuk mempertahankan foto jika tidak ada foto baru
	existing, existErr := services.GetSiswaByID(uint(id))
	if existErr != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Siswa tidak ditemukan"})
		return
	}

	siswa := parseSiswaForm(c)

	if siswa.NISN == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "NISN tidak boleh kosong"})
		return
	}
	if siswa.NamaSiswa == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nama siswa tidak boleh kosong"})
		return
	}

	// Handle upload foto baru
	fotoName, uploadErr := handleFotoUpload(c, siswa.NamaSiswa, siswa.NISN)
	if uploadErr != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": uploadErr.Error()})
		return
	}

	if fotoName != "" {
		// Ada foto baru → hapus foto lama dari disk
		if existing.FotoSiswa != "" {
			oldPath := filepath.Join("uploads/foto_siswa", existing.FotoSiswa)
			_ = os.Remove(oldPath)
		}
		siswa.FotoSiswa = fotoName
	} else {
		// Tidak ada foto baru → pertahankan foto lama
		siswa.FotoSiswa = existing.FotoSiswa
	}

	if err := services.UpdateSiswa(uint(id), siswa); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Siswa berhasil diupdate"})
}

func DeleteSiswa(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	// Hapus foto dari disk kalau ada
	existing, existErr := services.GetSiswaByID(uint(id))
	if existErr == nil && existing.FotoSiswa != "" {
		oldPath := filepath.Join("uploads/foto_siswa", existing.FotoSiswa)
		_ = os.Remove(oldPath)
	}

	if err := services.DeleteSiswa(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Siswa berhasil dihapus"})
}
