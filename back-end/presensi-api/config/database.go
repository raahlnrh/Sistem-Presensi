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

	// Seed akun admin default
	seedAdminUser(database)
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
