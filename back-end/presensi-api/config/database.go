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
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=disable client_encoding=UTF8",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
	)

	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		log.Fatal("Failed to connect to database: ", err)
	}

	// Drop constraint lama dari schema sebelumnya agar AutoMigrate tidak crash
	dropOldConstraintsIfExists(database)

	// Ubah tipe kolom jam_mulai dan jam_selesai jika masih timestamptz
	fixJamPelajaranColumnTypes(database)

	// Ubah tipe kolom latitude, longitude, radius di keterangan_absen_lokasi jika masih varchar
	fixLokasiColumnTypes(database)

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

// fixJamPelajaranColumnTypes mengubah kolom jam_mulai dan jam_selesai
// dari timestamptz ke time without time zone jika tipe saat ini tidak sesuai.
func fixJamPelajaranColumnTypes(db *gorm.DB) {
	alterSQL := `
		DO $$
		BEGIN
			-- Ubah jam_mulai jika bukan tipe time
			IF EXISTS (
				SELECT 1 FROM information_schema.columns
				WHERE table_name = 'jam_pelajaran'
				  AND column_name = 'jam_mulai'
				  AND data_type != 'time without time zone'
			) THEN
				ALTER TABLE jam_pelajaran
					ALTER COLUMN jam_mulai TYPE time without time zone
					USING jam_mulai::time;
			END IF;

			-- Ubah jam_selesai jika bukan tipe time
			IF EXISTS (
				SELECT 1 FROM information_schema.columns
				WHERE table_name = 'jam_pelajaran'
				  AND column_name = 'jam_selesai'
				  AND data_type != 'time without time zone'
			) THEN
				ALTER TABLE jam_pelajaran
					ALTER COLUMN jam_selesai TYPE time without time zone
					USING jam_selesai::time;
			END IF;
		END
		$$;
	`
	if err := db.Exec(alterSQL).Error; err != nil {
		log.Printf("Warning: fixJamPelajaranColumnTypes: %v", err)
	} else {
		log.Println("jam_pelajaran column types verified/fixed")
	}
}

// fixLokasiColumnTypes mengubah kolom latitude, longitude, radius
// dari varchar ke double precision jika tipe saat ini tidak sesuai.
func fixLokasiColumnTypes(db *gorm.DB) {
	alterSQL := `
		DO $$
		BEGIN
			IF EXISTS (
				SELECT 1 FROM information_schema.columns
				WHERE table_name = 'keterangan_absen_lokasi'
				  AND column_name = 'latitude'
				  AND data_type = 'character varying'
			) THEN
				ALTER TABLE keterangan_absen_lokasi
					ALTER COLUMN latitude TYPE double precision USING latitude::double precision,
					ALTER COLUMN longitude TYPE double precision USING longitude::double precision;
			END IF;

			IF EXISTS (
				SELECT 1 FROM information_schema.columns
				WHERE table_name = 'keterangan_absen_lokasi'
				  AND column_name = 'radius'
				  AND data_type = 'character varying'
			) THEN
				ALTER TABLE keterangan_absen_lokasi
					ALTER COLUMN radius TYPE double precision USING radius::double precision;
			END IF;
		END
		$$;
	`
	if err := db.Exec(alterSQL).Error; err != nil {
		log.Printf("Warning: fixLokasiColumnTypes: %v", err)
	} else {
		log.Println("keterangan_absen_lokasi column types verified/fixed")
	}
}

// dropOldConstraintsIfExists menghapus constraint lama dengan raw SQL IF EXISTS
// agar GORM AutoMigrate tidak gagal saat constraint tidak ada di DB
func dropOldConstraintsIfExists(db *gorm.DB) {
	type constraintDef struct {
		Table      string
		Constraint string
	}

	oldConstraints := []constraintDef{
		// Constraint dari schema users sebelumnya (format GORM)
		{"users", "uni_users_username"},
		{"users", "uni_users_name"},
		{"users", "uni_users_no_hp"},
		{"users", "uni_users_role"},
		// Constraint dari schema users sebelumnya (format PostgreSQL default)
		{"users", "users_username_key"},
		{"users", "users_name_key"},
		{"users", "users_no_hp_key"},
		// Constraint dari schema siswa sebelumnya (format GORM)
		{"siswa", "uni_siswa_id_kelas"},
		{"siswa", "uni_siswa_id_orang_tua"},
		{"siswa", "uni_siswa_status"},
		{"siswa", "uni_siswa_jenis_kelamin"},
		// Constraint dari schema mata_pelajaran sebelumnya
		{"mata_pelajaran", "uni_mata_pelajaran_kode_mapel"},
		{"mata_pelajaran", "mata_pelajaran_kode_mapel_key"},
	}

	for _, c := range oldConstraints {
		rawSQL := fmt.Sprintf(
			`DO $$ BEGIN ALTER TABLE IF EXISTS "%s" DROP CONSTRAINT IF EXISTS "%s"; EXCEPTION WHEN others THEN NULL; END $$;`,
			c.Table, c.Constraint,
		)
		if execErr := db.Exec(rawSQL).Error; execErr != nil {
			log.Printf("Info: skip constraint %s.%s: %v", c.Table, c.Constraint, execErr)
		}
	}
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
