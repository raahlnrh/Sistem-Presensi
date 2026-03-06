package config

import (
	"fmt"
	"log"
	"os"
	"presensi-api/models"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func ConnectDB() {
	dsn := fmt.Sprintf(
		"host=%s user=%s dbname=%s port=%s sslmode=disable TimeZone=Asia/Jakarta",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
	)
	if os.Getenv("DB_PASSWORD") != "" {
		dsn += fmt.Sprintf(" password=%s", os.Getenv("DB_PASSWORD"))
	}

	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		log.Fatal("Failed to connect to database: ", err)
	}

	// Auto migrate semua tabel
	migrateErr := database.AutoMigrate(
		&models.Role{},
		&models.Permission{},
		&models.RolePermission{},
		&models.User{},
		&models.Guru{},
		&models.TahunAjaran{},
		&models.Kelas{},
		&models.MataPelajaran{},
		&models.JamPelajaran{},
		&models.JadwalPelajaran{},
		&models.Siswa{},
		&models.Presensi{},
		&models.Informasi{},
		&models.KeteranganAbsenLokasi{},
		&models.RiwayatKelas{},
		&models.RiwayatPresensi{},
	)
	if migrateErr != nil {
		log.Printf("Warning: AutoMigrate issue (non-fatal): %v", migrateErr)
	} else {
		log.Println("Database migrated successfully")
	}

	DB = database
	log.Println("Database connected successfully")

	// Seed akun admin default dan permissions
	seedAdminUser(database)
	seedPermissions(database)
}

// seedAdminUser membuat role admin dan user admin default jika belum ada
func seedAdminUser(db *gorm.DB) {
	// 1. Pastikan role "admin" ada
	var role models.Role
	if err := db.Where("nama_role = ?", "admin").First(&role).Error; err != nil {
		role = models.Role{NamaRole: "admin"}
		if createErr := db.Create(&role).Error; createErr != nil {
			log.Printf("Warning: gagal membuat role admin: %v", createErr)
			return
		}
		log.Println("Role admin berhasil dibuat")
	}

	// 2. Pastikan user "admin" ada
	var user models.User
	if err := db.Where("username = ?", "admin").First(&user).Error; err != nil {
		hashedPassword, hashErr := bcrypt.GenerateFromPassword([]byte("admin123*"), bcrypt.DefaultCost)
		if hashErr != nil {
			log.Printf("Warning: gagal hash password admin: %v", hashErr)
			return
		}
		user = models.User{
			Username: "admin",
			Email:    "admin@admin.com",
			Password: string(hashedPassword),
			RoleID:   role.IDRole,
		}
		if createErr := db.Create(&user).Error; createErr != nil {
			log.Printf("Warning: gagal membuat user admin: %v", createErr)
			return
		}
		log.Println("User admin berhasil dibuat (username: admin, password: admin123*)")
	} else {
		log.Println("User admin sudah ada, skip seeding")
	}
}

// seedPermissions membuat default permissions dan assign ke admin role
func seedPermissions(db *gorm.DB) {
	// Daftar permissions yang akan di-seed
	permissions := []models.Permission{
		{NamaPermission: "dashboard_view", Deskripsi: "Lihat Dashboard"},
		{NamaPermission: "siswa_view", Deskripsi: "Lihat Daftar Siswa"},
		{NamaPermission: "siswa_create", Deskripsi: "Buat Siswa Baru"},
		{NamaPermission: "siswa_edit", Deskripsi: "Edit Data Siswa"},
		{NamaPermission: "siswa_delete", Deskripsi: "Hapus Siswa"},
		{NamaPermission: "guru_view", Deskripsi: "Lihat Daftar Guru"},
		{NamaPermission: "guru_create", Deskripsi: "Buat Guru Baru"},
		{NamaPermission: "guru_edit", Deskripsi: "Edit Data Guru"},
		{NamaPermission: "guru_delete", Deskripsi: "Hapus Guru"},
		{NamaPermission: "kelas_view", Deskripsi: "Lihat Daftar Kelas"},
		{NamaPermission: "kelas_create", Deskripsi: "Buat Kelas Baru"},
		{NamaPermission: "kelas_edit", Deskripsi: "Edit Kelas"},
		{NamaPermission: "kelas_delete", Deskripsi: "Hapus Kelas"},
		{NamaPermission: "presensi_view", Deskripsi: "Lihat Presensi"},
		{NamaPermission: "presensi_create", Deskripsi: "Buat Presensi"},
		{NamaPermission: "presensi_edit", Deskripsi: "Edit Presensi"},
		{NamaPermission: "presensi_delete", Deskripsi: "Hapus Presensi"},
		{NamaPermission: "jadwal_view", Deskripsi: "Lihat Jadwal Pelajaran"},
		{NamaPermission: "jadwal_create", Deskripsi: "Buat Jadwal Pelajaran"},
		{NamaPermission: "jadwal_edit", Deskripsi: "Edit Jadwal Pelajaran"},
		{NamaPermission: "jadwal_delete", Deskripsi: "Hapus Jadwal Pelajaran"},
		{NamaPermission: "mapel_view", Deskripsi: "Lihat Mata Pelajaran"},
		{NamaPermission: "mapel_create", Deskripsi: "Buat Mata Pelajaran"},
		{NamaPermission: "mapel_edit", Deskripsi: "Edit Mata Pelajaran"},
		{NamaPermission: "mapel_delete", Deskripsi: "Hapus Mata Pelajaran"},
		{NamaPermission: "user_view", Deskripsi: "Lihat Daftar User"},
		{NamaPermission: "user_create", Deskripsi: "Buat User Baru"},
		{NamaPermission: "user_edit", Deskripsi: "Edit Data User"},
		{NamaPermission: "user_delete", Deskripsi: "Hapus User"},
		{NamaPermission: "role_view", Deskripsi: "Lihat Daftar Role"},
		{NamaPermission: "role_create", Deskripsi: "Buat Role Baru"},
		{NamaPermission: "role_edit", Deskripsi: "Edit Role"},
		{NamaPermission: "role_delete", Deskripsi: "Hapus Role"},
		{NamaPermission: "role_permission_manage", Deskripsi: "Kelola Permission Role"},
		{NamaPermission: "informasi_view", Deskripsi: "Lihat Informasi"},
		{NamaPermission: "informasi_create", Deskripsi: "Buat Informasi"},
		{NamaPermission: "informasi_edit", Deskripsi: "Edit Informasi"},
		{NamaPermission: "informasi_delete", Deskripsi: "Hapus Informasi"},
		{NamaPermission: "lokasi_view", Deskripsi: "Lihat Lokasi"},
		{NamaPermission: "lokasi_create", Deskripsi: "Buat Lokasi"},
		{NamaPermission: "lokasi_edit", Deskripsi: "Edit Lokasi"},
		{NamaPermission: "lokasi_delete", Deskripsi: "Hapus Lokasi"},
		{NamaPermission: "tahun_ajaran_view", Deskripsi: "Lihat Tahun Ajaran"},
		{NamaPermission: "tahun_ajaran_create", Deskripsi: "Buat Tahun Ajaran"},
		{NamaPermission: "tahun_ajaran_edit", Deskripsi: "Edit Tahun Ajaran"},
		{NamaPermission: "tahun_ajaran_delete", Deskripsi: "Hapus Tahun Ajaran"},
		{NamaPermission: "jam_view", Deskripsi: "Lihat Jam Pelajaran"},
		{NamaPermission: "jam_create", Deskripsi: "Buat Jam Pelajaran"},
		{NamaPermission: "jam_edit", Deskripsi: "Edit Jam Pelajaran"},
		{NamaPermission: "jam_delete", Deskripsi: "Hapus Jam Pelajaran"},
		{NamaPermission: "kenaikan_kelas_view", Deskripsi: "Lihat Kenaikan Kelas"},
		{NamaPermission: "kenaikan_kelas_manage", Deskripsi: "Kelola Kenaikan Kelas"},
		{NamaPermission: "riwayat_presensi_view", Deskripsi: "Lihat Riwayat Presensi"},
		{NamaPermission: "riwayat_kelas_view", Deskripsi: "Lihat Riwayat Kelas"},
	}

	// Simpan setiap permission ke database jika belum ada
	for _, perm := range permissions {
		var existing models.Permission
		if err := db.Where("nama_permission = ?", perm.NamaPermission).First(&existing).Error; err != nil {
			if err == gorm.ErrRecordNotFound {
				if createErr := db.Create(&perm).Error; createErr != nil {
					log.Printf("Warning: gagal membuat permission %s: %v", perm.NamaPermission, createErr)
				}
			}
		}
	}

	// Assign semua permissions ke role admin
	var adminRole models.Role
	if err := db.Where("nama_role = ?", "admin").First(&adminRole).Error; err == nil {
		// Ambil semua permission
		var allPermissions []models.Permission
		db.Find(&allPermissions)

		for _, perm := range allPermissions {
			// Cek apakah sudah ada
			var existing models.RolePermission
			if err := db.Where("id_role = ? AND id_permission = ?", adminRole.IDRole, perm.IDPermission).First(&existing).Error; err != nil {
				if err == gorm.ErrRecordNotFound {
					rp := models.RolePermission{
						IDRole:       adminRole.IDRole,
						IDPermission: perm.IDPermission,
					}
					if createErr := db.Create(&rp).Error; createErr != nil {
						log.Printf("Warning: gagal assign permission ke admin: %v", createErr)
					}
				}
			}
		}
		log.Println("Permissions berhasil di-seed dan di-assign ke role admin")
	}
}
