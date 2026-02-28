package services

import (
	"errors"
	"presensi-api/config"
	"presensi-api/models"

	"golang.org/x/crypto/bcrypt"
)

// LoginResult adalah struct response setelah login berhasil
type LoginResult struct {
	AccountType string      `json:"account_type"` // "user" atau "siswa"
	UserData    interface{} `json:"data"`
	RoleName    string      `json:"role_name,omitempty"`
}

// LoginWeb hanya mengizinkan user dengan role admin atau guru
func LoginWeb(username, password string) (*LoginResult, error) {
	var user models.User
	if err := config.DB.Where("username = ?", username).First(&user).Error; err != nil {
		return nil, errors.New("username atau password salah")
	}

	// Verifikasi password dengan bcrypt
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return nil, errors.New("username atau password salah")
	}

	// Ambil data role
	var role models.Role
	if err := config.DB.First(&role, user.RoleID).Error; err != nil {
		return nil, errors.New("role tidak ditemukan")
	}

	// Siswa tidak boleh login di web
	if role.NamaRole != "admin" && role.NamaRole != "guru" {
		return nil, errors.New("akses ditolak: hanya admin dan guru yang dapat login di website")
	}

	// Sembunyikan password sebelum dikembalikan
	user.Password = ""

	return &LoginResult{
		AccountType: "user",
		UserData:    user,
		RoleName:    role.NamaRole,
	}, nil
}

// LoginAndroid mengizinkan semua role termasuk siswa (via NISN)
func LoginAndroid(username, password string) (*LoginResult, error) {
	// Coba autentikasi sebagai user (admin/guru) terlebih dahulu
	var user models.User
	if err := config.DB.Where("username = ?", username).First(&user).Error; err == nil {
		// User ditemukan, verifikasi password
		if bcryptErr := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); bcryptErr == nil {
			// Ambil data role
			var role models.Role
			if roleErr := config.DB.First(&role, user.RoleID).Error; roleErr != nil {
				return nil, errors.New("role tidak ditemukan")
			}

			user.Password = ""
			return &LoginResult{
				AccountType: "user",
				UserData:    user,
				RoleName:    role.NamaRole,
			}, nil
		}
		// User ditemukan tapi password salah
		return nil, errors.New("username atau password salah")
	}

	// Jika tidak ditemukan di tabel users, coba sebagai siswa menggunakan NISN
	var siswa models.Siswa
	if err := config.DB.Where("nisn = ?", username).First(&siswa).Error; err != nil {
		return nil, errors.New("akun tidak ditemukan")
	}

	// Siswa ditemukan — login berhasil (siswa tidak memiliki password)
	return &LoginResult{
		AccountType: "siswa",
		UserData:    siswa,
		RoleName:    "siswa",
	}, nil
}
