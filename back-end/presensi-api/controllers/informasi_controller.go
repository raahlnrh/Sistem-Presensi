package controllers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"presensi-api/models"
	"presensi-api/services"
	"regexp"
	"strconv"
	"strings"
	"time"
	"unicode"

	"github.com/gin-gonic/gin"
)

// slugify mengubah string menjadi slug aman untuk nama file
func slugify(s string) string {
	var result []rune
	for _, r := range s {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			result = append(result, unicode.ToLower(r))
		} else if unicode.IsSpace(r) || r == '-' || r == '_' {
			result = append(result, '-')
		}
	}
	slug := string(result)
	re := regexp.MustCompile(`-+`)
	slug = re.ReplaceAllString(slug, "-")
	slug = strings.Trim(slug, "-")
	if len([]rune(slug)) > 50 {
		slug = string([]rune(slug)[:50])
	}
	if slug == "" {
		slug = "informasi"
	}
	return slug
}

func GetInformasi(c *gin.Context) {
	// Jika ada query param ?jenjang=X, filter berdasarkan jenjang
	jenjang := c.Query("jenjang")
	if jenjang != "" {
		data, err := services.GetInformasiByJenjang(jenjang)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusOK, data)
		return
	}

	data, err := services.GetAllInformasi()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, data)
}

func GetInformasiByID(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	data, err := services.GetInformasiByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Informasi tidak ditemukan"})
		return
	}
	c.JSON(http.StatusOK, data)
}

func CreateInformasi(c *gin.Context) {
	judul := strings.TrimSpace(c.PostForm("judul"))
	isi := strings.TrimSpace(c.PostForm("isi"))
	targetJenjang := strings.TrimSpace(c.PostForm("target_jenjang"))
	idGuruStr := strings.TrimSpace(c.PostForm("id_guru"))

	if judul == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul tidak boleh kosong"})
		return
	}

	var idGuru uint
	if idGuruStr != "" {
		if parsed, err := strconv.Atoi(idGuruStr); err == nil {
			idGuru = uint(parsed)
		}
	}

	// Handle file upload (opsional)
	fileName := ""
	file, header, err := c.Request.FormFile("file")
	if err == nil && file != nil {
		defer file.Close()

		ext := strings.ToLower(filepath.Ext(header.Filename))
		allowedExts := map[string]bool{
			".pdf": true, ".jpg": true, ".jpeg": true,
			".png": true, ".gif": true, ".webp": true,
		}
		if !allowedExts[ext] {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Format file tidak didukung. Gunakan PDF, JPG, PNG, GIF, atau WEBP"})
			return
		}

		// Rename: informasi_YYYYMMDD_HHMMSS_<slug>.<ext>
		now := time.Now()
		slug := slugify(judul)
		fileName = fmt.Sprintf("informasi_%s_%s%s",
			now.Format("20060102_150405"),
			slug,
			ext,
		)

		// Buat folder kalau belum ada
		uploadDir := "uploads/informasi"
		if mkErr := os.MkdirAll(uploadDir, 0755); mkErr != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat folder upload"})
			return
		}

		// Baca konten file
		fileBytes := make([]byte, header.Size)
		if _, readErr := file.Read(fileBytes); readErr != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membaca file"})
			return
		}

		// Simpan ke disk
		destPath := filepath.Join(uploadDir, fileName)
		if writeErr := os.WriteFile(destPath, fileBytes, 0644); writeErr != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan file"})
			return
		}
	}

	info := models.Informasi{
		Judul:         judul,
		Isi:           isi,
		File:          fileName,
		TargetJenjang: targetJenjang,
		IDGuru:        idGuru,
	}

	if err := services.CreateInformasi(info); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"message": "Informasi berhasil ditambahkan"})
}

func UpdateInformasi(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	// Ambil data lama supaya bisa pertahankan file lama jika tidak ada file baru
	existing, existErr := services.GetInformasiByID(uint(id))
	if existErr != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Informasi tidak ditemukan"})
		return
	}

	judul := strings.TrimSpace(c.PostForm("judul"))
	isi := strings.TrimSpace(c.PostForm("isi"))
	targetJenjang := strings.TrimSpace(c.PostForm("target_jenjang"))
	idGuruStr := strings.TrimSpace(c.PostForm("id_guru"))

	if judul == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Judul tidak boleh kosong"})
		return
	}

	var idGuru uint
	if idGuruStr != "" {
		if parsed, err := strconv.Atoi(idGuruStr); err == nil {
			idGuru = uint(parsed)
		}
	}

	// Pertahankan file lama jika tidak ada file baru
	fileName := existing.File
	file, header, err := c.Request.FormFile("file")
	if err == nil && file != nil {
		defer file.Close()

		ext := strings.ToLower(filepath.Ext(header.Filename))
		allowedExts := map[string]bool{
			".pdf": true, ".jpg": true, ".jpeg": true,
			".png": true, ".gif": true, ".webp": true,
		}
		if !allowedExts[ext] {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Format file tidak didukung. Gunakan PDF, JPG, PNG, GIF, atau WEBP"})
			return
		}

		now := time.Now()
		slug := slugify(judul)
		fileName = fmt.Sprintf("informasi_%s_%s%s",
			now.Format("20060102_150405"),
			slug,
			ext,
		)

		uploadDir := "uploads/informasi"
		if mkErr := os.MkdirAll(uploadDir, 0755); mkErr != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membuat folder upload"})
			return
		}

		fileBytes := make([]byte, header.Size)
		if _, readErr := file.Read(fileBytes); readErr != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal membaca file"})
			return
		}

		destPath := filepath.Join(uploadDir, fileName)
		if writeErr := os.WriteFile(destPath, fileBytes, 0644); writeErr != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menyimpan file"})
			return
		}

		// Hapus file lama dari disk
		if existing.File != "" {
			oldPath := filepath.Join("uploads/informasi", existing.File)
			_ = os.Remove(oldPath)
		}
	}

	info := models.Informasi{
		Judul:         judul,
		Isi:           isi,
		File:          fileName,
		TargetJenjang: targetJenjang,
		IDGuru:        idGuru,
	}

	if err := services.UpdateInformasi(uint(id), info); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Informasi berhasil diupdate"})
}

func DeleteInformasi(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))

	// Hapus file dari disk kalau ada
	existing, existErr := services.GetInformasiByID(uint(id))
	if existErr == nil && existing.File != "" {
		oldPath := filepath.Join("uploads/informasi", existing.File)
		_ = os.Remove(oldPath)
	}

	if err := services.DeleteInformasi(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Informasi berhasil dihapus"})
}
