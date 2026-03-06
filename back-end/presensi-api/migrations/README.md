# Database Migrations

Folder ini berisi semua migration files untuk database schema. Migration files mengorganisir perubahan database schema dalam format terstruktur yang mudah di-track dan di-rollback.

## 📁 File Structure

```
migrations/
├── 001_create_permission_table.up.sql
├── 001_create_permission_table.down.sql
├── 002_create_role_permission_table.up.sql
├── 002_create_role_permission_table.down.sql
├── 003_create_riwayat_presensi_table.up.sql
├── 003_create_riwayat_presensi_table.down.sql
├── 004_create_riwayat_kelas_table.up.sql
├── 004_create_riwayat_kelas_table.down.sql
├── master_migration.sql     (run all migrations sekaligus)
├── rollback.sql             (drop semua tables)
└── README.md                (file ini)
```

## 📝 Naming Convention

Naming format: `{sequence}_{description}.{direction}.sql`

- **sequence**: Nomor urut (001, 002, dll) - menentukan urutan eksekusi
- **description**: Deskripsi singkat apa yang di-create/drop
- **direction**:
  - `.up.sql` = migration forward (create/add)
  - `.down.sql` = rollback (drop/remove)

## 🚀 Cara Menggunakan

### Option 1: Run Master Migration (Recommended)

Jalankan semua migrations sekaligus dengan satu command:

```bash
# Connect ke database dan jalankan master migration
psql -h localhost -U postgres -d db_presenti -f migrations/master_migration.sql
```

**Parameter:**

- `-h localhost` - Host database
- `-U postgres` - Username database
- `-d db_presenti` - Nama database
- `-f migrations/master_migration.sql` - File yang akan di-run

### Option 2: Run Individual Migrations (If using migration tool)

Jika menggunakan tool seperti migrate atau flyway:

```bash
# Run migration 001
psql -h localhost -U postgres -d db_presenti -f migrations/001_create_permission_table.up.sql

# Run migration 002
psql -h localhost -U postgres -d db_presenti -f migrations/002_create_role_permission_table.up.sql

# dst...
```

### Option 3: Direct Query dalam Go Application

Bisa juga langsung execute dari Go code:

```go
// Di config/database.go atau migration helper
import _ "embed"

//go:embed migrations/master_migration.sql
var migrationSQL string

// Apply migration
if err := db.Exec(migrationSQL).Error; err != nil {
    log.Fatal("Migration failed:", err)
}
```

## 🔄 Rollback / Reset Database

### Reset Semua Tables Baru

Jika ingin menghapus semua table yang baru dibuat:

```bash
psql -h localhost -U postgres -d db_presenti -f migrations/rollback.sql
```

### Drop Tabel Specific

Jika hanya ingin drop satu table:

```bash
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS permission CASCADE;"
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS role_permission CASCADE;"
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS riwayat_presensi CASCADE;"
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS riwayat_kelas CASCADE;"
```

## 📊 Tables yang Dibuat

### 1. `permission`

Master tabel untuk daftar permissions/hak akses

```sql
Columns:
- id_permission (PK): SERIAL
- nama_permission: VARCHAR(100) UNIQUE
- deskripsi: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

**Default Permissions:** 50+ permissions untuk berbagai modul (siswa, guru, kelas, presensi, dll)

### 2. `role_permission`

Junction table menghubungkan role dan permission (many-to-many)

```sql
Columns:
- id_role_permission (PK): SERIAL
- id_role (FK): INTEGER → role(id_role)
- id_permission (FK): INTEGER → permission(id_permission)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
- UNIQUE(id_role, id_permission)
```

### 3. `riwayat_presensi`

Archive/history tabel untuk presensi dari tahun ajaran sebelumnya

```sql
Columns:
- id_riwayat_presensi (PK): SERIAL
- id_siswa (FK): INTEGER → siswa(id_siswa)
- id_tahun_ajaran (FK): INTEGER → tahun_ajaran(id_tahun_ajaran)
- id_kelas (FK): INTEGER → kelas(id_kelas)
- id_mapel (FK): INTEGER → mata_pelajaran(id_mapel)
- tanggal_presensi: DATE
- status_presensi: VARCHAR(50)
- keterangan: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

### 4. `riwayat_kelas`

Archive/history tabel untuk data kelas siswa dari tahun ajaran sebelumnya

```sql
Columns:
- id_riwayat_kelas (PK): SERIAL
- id_siswa (FK): INTEGER → siswa(id_siswa)
- id_kelas_lama (FK): INTEGER → kelas(id_kelas)
- id_kelas_baru (FK): INTEGER → kelas(id_kelas)
- id_tahun_ajaran (FK): INTEGER → tahun_ajaran(id_tahun_ajaran)
- tipe_perubahan: VARCHAR(50) -- naik_kelas, mutasi, dropout, dll
- tanggal_perubahan: DATE
- keterangan: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

## 📖 Contoh Penggunaan

### Create Admin User dengan Semua Permissions

```sql
-- Permission sudah otomatis di-assign ke admin saat migration
-- Bisa di-verify dengan query:
SELECT p.nama_permission, p.deskripsi
FROM role_permission rp
JOIN permission p ON rp.id_permission = p.id_permission
JOIN role r ON rp.id_role = r.id_role
WHERE r.nama_role = 'admin';
```

### Assign Permission ke Role Guru

```sql
-- Assign specific permissions ke role guru
INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission
FROM role r, permission p
WHERE r.nama_role = 'guru'
  AND p.nama_permission IN ('dashboard_view', 'presensi_view', 'jadwal_view', 'informasi_view');
```

### Lihat Riwayat Presensi Siswa

```sql
SELECT rp.*, s.nama_siswa, k.nama_kelas, ta.tahun
FROM riwayat_presensi rp
JOIN siswa s ON rp.id_siswa = s.id_siswa
JOIN kelas k ON rp.id_kelas = k.id_kelas
JOIN tahun_ajaran ta ON rp.id_tahun_ajaran = ta.id_tahun_ajaran
WHERE s.id_siswa = 1
ORDER BY rp.tanggal_presensi DESC;
```

## ⚠️ Important Notes

1. **Foreign Key Constraints**: Semua tabel menggunakan ON DELETE CASCADE untuk relation integrity
2. **Unique Constraints**: `role_permission` mem-prevent duplicate assign permission ke role
3. **Indexes**: Semua tabel punya index untuk optimize query performance
4. **Timestamps**: Semua tabel punya `created_at` dan `updated_at` untuk audit trail
5. **Default Data**: 50+ permissions di-seed otomatis, semua assign ke role admin

## 🔗 Integration dengan Go

Edit `config/database.go` untuk auto-run migrations:

```go
func ConnectDB() {
    // ... existing code ...

    // Auto migrate dengan models
    migrateErr := database.AutoMigrate(
        &models.Role{},
        &models.Permission{},
        &models.RolePermission{},
        &models.Siswa{},
        &models.RiwayatPresensi{},
        &models.RiwayatKelas{},
        // ... other models ...
    )
}
```

Atau manual run migration SQL:

```go
//go:embed migrations/master_migration.sql
var masterMigration string

func runMigration(db *gorm.DB) {
    if err := db.Exec(masterMigration).Error; err != nil {
        log.Fatal("Migration failed:", err)
    }
}
```

## 📞 Troubleshooting

### Error: "relation does not exist"

Pastikan migration sudah di-run sebelum aplikasi start.

### Error: "foreign key constraint fails"

Pastikan run migration dalam urutan yang benar (role/permission harus ada sebelum role_permission).

### Need to reset everything?

```bash
# Drop semua tables
psql -h localhost -U postgres -d db_presenti -f migrations/rollback.sql

# Re-run migration
psql -h localhost -U postgres -d db_presenti -f migrations/master_migration.sql
```

---

**Last Updated**: 2026-03-05
