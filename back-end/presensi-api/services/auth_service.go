package services

import (
	"errors"
	"presensi-api/config"
	"presensi-api/models"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

// LoginResult adalah struct response setelah login berhasil
type LoginResult struct {
	AccountType string        `json:"account_type"` // "user" atau "siswa"
	UserData    interface{}   `json:"data"`
	RoleName    string        `json:"role_name,omitempty"`
	Profile     interface{}   `json:"profile,omitempty"` // data guru/siswa lengkap
	Permissions []interface{} `json:"permissions,omitempty"` // daftar permissions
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

	roleLower := strings.ToLower(role.NamaRole)

	// Siswa tidak boleh login di web
	if roleLower != "admin" && roleLower != "guru" {
		return nil, errors.New("akses ditolak: hanya admin dan guru yang dapat login di website")
	}

	// Sembunyikan password sebelum dikembalikan
	user.Password = ""

	result := &LoginResult{
		AccountType: "user",
		UserData:    user,
		RoleName:    roleLower,
	}

	// Jika role adalah guru, ambil data profil guru dari tabel guru berdasarkan NIP = username
	if roleLower == "guru" {
		var guru models.Guru
		if guruErr := config.DB.Where("nip = ?", user.Username).First(&guru).Error; guruErr == nil {
			// Ambil kelas yang diajar dari jadwal_pelajaran
			var jadwalList []models.JadwalPelajaran
			config.DB.Where("id_guru = ?", guru.IDGuru).Find(&jadwalList)

			kelasMap := make(map[uint]bool)
			mapelMap := make(map[uint]bool)
			var kelasIDs []uint
			var mapelIDs []uint

			for _, j := range jadwalList {
				if !kelasMap[j.IDKelas] {
					kelasMap[j.IDKelas] = true
					kelasIDs = append(kelasIDs, j.IDKelas)
				}
				if !mapelMap[j.IDMapel] {
					mapelMap[j.IDMapel] = true
					mapelIDs = append(mapelIDs, j.IDMapel)
				}
			}

			var kelasList []models.Kelas
			var namaKelasList []string
			if len(kelasIDs) > 0 {
				config.DB.Where("id_kelas IN ?", kelasIDs).Find(&kelasList)
				for _, k := range kelasList {
					namaKelasList = append(namaKelasList, k.NamaKelas)
				}
			}

			var mapelList []models.MataPelajaran
			var namaMapelList []string
			if len(mapelIDs) > 0 {
				config.DB.Where("id_mapel IN ?", mapelIDs).Find(&mapelList)
				for _, m := range mapelList {
					namaMapelList = append(namaMapelList, m.NamaMapel)
				}
			}

			result.Profile = map[string]interface{}{
				"id_guru":       guru.IDGuru,
				"nip":           guru.NIP,
				"nama_guru":     guru.NamaGuru,
				"no_telepon":    guru.NoTelepon,
				"agama":         guru.Agama,
				"alamat":        guru.Alamat,
				"status":        guru.Status,
				"jenis_kelamin": guru.JenisKelamin,
				"kelas_diajar":  namaKelasList,
				"mapel_diajar":  namaMapelList,
			}
		}
	}

	// Fetch permissions untuk role ini
	permissions, err := GetPermissionsByRole(user.RoleID)
	if err == nil && len(permissions) > 0 {
		for _, p := range permissions {
			result.Permissions = append(result.Permissions, map[string]interface{}{
				"id_permission":    p.IDPermission,
				"nama_permission":  p.NamaPermission,
				"deskripsi":        p.Deskripsi,
			})
		}
	}

	return result, nil
}

// LoginAndroid mengizinkan semua role termasuk siswa
func LoginAndroid(username, password string) (*LoginResult, error) {
	// Semua login melalui tabel users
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
	if roleErr := config.DB.First(&role, user.RoleID).Error; roleErr != nil {
		return nil, errors.New("role tidak ditemukan")
	}

	roleLower := strings.ToLower(role.NamaRole)

	user.Password = ""

	result := &LoginResult{
		AccountType: "user",
		UserData:    user,
		RoleName:    roleLower,
	}

	// Jika role adalah guru, ambil data profil guru dari tabel guru berdasarkan NIP = username
	if roleLower == "guru" {
		var guru models.Guru
		if guruErr := config.DB.Where("nip = ?", user.Username).First(&guru).Error; guruErr == nil {
			var jadwalList []models.JadwalPelajaran
			config.DB.Where("id_guru = ?", guru.IDGuru).Find(&jadwalList)

			kelasMap := make(map[uint]bool)
			mapelMap := make(map[uint]bool)
			var kelasIDs []uint
			var mapelIDs []uint

			for _, j := range jadwalList {
				if !kelasMap[j.IDKelas] {
					kelasMap[j.IDKelas] = true
					kelasIDs = append(kelasIDs, j.IDKelas)
				}
				if !mapelMap[j.IDMapel] {
					mapelMap[j.IDMapel] = true
					mapelIDs = append(mapelIDs, j.IDMapel)
				}
			}

			var kelasList []models.Kelas
			var namaKelasList []string
			if len(kelasIDs) > 0 {
				config.DB.Where("id_kelas IN ?", kelasIDs).Find(&kelasList)
				for _, k := range kelasList {
					namaKelasList = append(namaKelasList, k.NamaKelas)
				}
			}

			var mapelList []models.MataPelajaran
			var namaMapelList []string
			if len(mapelIDs) > 0 {
				config.DB.Where("id_mapel IN ?", mapelIDs).Find(&mapelList)
				for _, m := range mapelList {
					namaMapelList = append(namaMapelList, m.NamaMapel)
				}
			}

			result.Profile = map[string]interface{}{
				"id_guru":       guru.IDGuru,
				"nip":           guru.NIP,
				"nama_guru":     guru.NamaGuru,
				"no_telepon":    guru.NoTelepon,
				"agama":         guru.Agama,
				"alamat":        guru.Alamat,
				"status":        guru.Status,
				"jenis_kelamin": guru.JenisKelamin,
				"kelas_diajar":  namaKelasList,
				"mapel_diajar":  namaMapelList,
			}
		}
	}

	// Jika role adalah siswa, ambil data dari tabel siswa berdasarkan NISN = username
	if roleLower == "siswa" {
		result.AccountType = "siswa"
		var siswa models.Siswa
		if siswaErr := config.DB.Where("nisn = ?", user.Username).First(&siswa).Error; siswaErr == nil {
			// Ambil data kelas siswa
			var kelas models.Kelas
			var namaKelas string
			var jenjang string
			if kelasErr := config.DB.First(&kelas, siswa.IDKelas).Error; kelasErr == nil {
				namaKelas = kelas.NamaKelas
				jenjang = kelas.Jenjang
			}

			result.UserData = siswa
			result.Profile = map[string]interface{}{
				"nama_siswa":    siswa.NamaSiswa,
				"nisn":          siswa.NISN,
				"foto_siswa":    siswa.FotoSiswa,
				"jenis_kelamin": siswa.JenisKelamin,
				"alamat":        siswa.Alamat,
				"nama_kelas":    namaKelas,
				"jenjang":       jenjang,
			}
		}
	}

	// Fetch permissions untuk role ini
	permissions, err := GetPermissionsByRole(user.RoleID)
	if err == nil && len(permissions) > 0 {
		for _, p := range permissions {
			result.Permissions = append(result.Permissions, map[string]interface{}{
				"id_permission":    p.IDPermission,
				"nama_permission":  p.NamaPermission,
				"deskripsi":        p.Deskripsi,
			})
		}
	}

	return result, nil
}
