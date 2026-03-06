# 🗄️ Database Migrations - Complete Guide

## 📦 Apa yang Dibuat?

Saya telah membuat lengkap **migration system** untuk 4 tabel baru:

1. **permission** - Master tabel hak akses
2. **role_permission** - Junction table role ↔ permission
3. **riwayat_presensi** - Archive presensi tahun lalu
4. **riwayat_kelas** - Archive kelas siswa tahun lalu

## 🗂️ File Structure

```
migrations/
├── 001_create_permission_table.up.sql           ✅ Create permission
├── 001_create_permission_table.down.sql         ❌ Drop permission
├── 002_create_role_permission_table.up.sql      ✅ Create role_permission
├── 002_create_role_permission_table.down.sql    ❌ Drop role_permission
├── 003_create_riwayat_presensi_table.up.sql     ✅ Create riwayat_presensi
├── 003_create_riwayat_presensi_table.down.sql   ❌ Drop riwayat_presensi
├── 004_create_riwayat_kelas_table.up.sql        ✅ Create riwayat_kelas
├── 004_create_riwayat_kelas_table.down.sql      ❌ Drop riwayat_kelas
├── master_migration.sql                         🚀 Run all migrations at once
├── rollback.sql                                 💥 Drop all new tables
├── backup_new_tables.sh                         💾 Backup (Linux/Mac)
├── backup_new_tables.bat                        💾 Backup (Windows)
└── README.md                                    📖 Detailed documentation
```

## 🚀 Cara Menggunakan

### Step 1: Run Master Migration

```bash
# Run all migrations sekaligus
psql -h localhost -U postgres -d db_presenti -f migrations/master_migration.sql
```

**Atau dengan password prompt:**

```bash
psql -h localhost -U postgres -d db_presenti -W -f migrations/master_migration.sql
```

### Step 2: Verify Migration

```bash
# Check if tables created successfully
psql -h localhost -U postgres -d db_presenti -c "
  SELECT table_name
  FROM information_schema.tables
  WHERE table_name IN ('permission', 'role_permission', 'riwayat_presensi', 'riwayat_kelas');
"
```

Output harusnya:

```
       table_name
──────────────────────
 permission
 role_permission
 riwayat_presensi
 riwayat_kelas
(4 rows)
```

### Step 3: Verify Permissions

```bash
# Check default permissions
psql -h localhost -U postgres -d db_presenti -c "
  SELECT COUNT(*) as total_permissions FROM permission;
"
```

Output harusnya:

```
 total_permissions
───────────────────
                48
(1 row)
```

## 📋 Tabel Details

### 1️⃣ permission (50+ default)

Semua permission yang tersedia di system:

```sql
-- Lihat semua permissions
SELECT id_permission, nama_permission, deskripsi
FROM permission
ORDER BY nama_permission;
```

**Example permissions:**

- dashboard_view, siswa_view, siswa_create, siswa_edit, siswa_delete
- guru_view, guru_create, guru_edit, guru_delete
- kelas_view, kelas_create, kelas_edit, kelas_delete
- presensi_view, presensi_create, presensi_edit, presensi_delete
- jadwal_view, jadwal_create, jadwal_edit, jadwal_delete
- user_view, user_create, user_edit, user_delete
- role_view, role_create, role_edit, role_delete, role_permission_manage
- dll... (48 total)

### 2️⃣ role_permission

Menghubungkan role dengan permissions:

```sql
-- Lihat semua permissions untuk admin
SELECT p.nama_permission, p.deskripsi
FROM role_permission rp
JOIN permission p ON rp.id_permission = p.id_permission
JOIN role r ON rp.id_role = r.id_role
WHERE r.nama_role = 'admin';
```

### 3️⃣ riwayat_presensi

Archive presensi untuk riwayat/laporan:

```sql
-- Lihat riwayat presensi siswa tertentu
SELECT rp.tanggal_presensi, rp.status_presensi, s.nama_siswa, k.nama_kelas
FROM riwayat_presensi rp
JOIN siswa s ON rp.id_siswa = s.id_siswa
JOIN kelas k ON rp.id_kelas = k.id_kelas
WHERE s.id_siswa = 1
ORDER BY rp.tanggal_presensi DESC;
```

### 4️⃣ riwayat_kelas

Archive kelas siswa untuk riwayat:

```sql
-- Lihat riwayat kelas siswa
SELECT rk.tanggal_perubahan, rk.tipe_perubahan,
       k1.nama_kelas as kelas_lama, k2.nama_kelas as kelas_baru,
       s.nama_siswa
FROM riwayat_kelas rk
JOIN siswa s ON rk.id_siswa = s.id_siswa
JOIN kelas k1 ON rk.id_kelas_lama = k1.id_kelas
JOIN kelas k2 ON rk.id_kelas_baru = k2.id_kelas
WHERE s.id_siswa = 1;
```

## 🔄 Backup & Restore

### Backup Tables Baru (Windows)

```bash
cd back-end/presensi-api/migrations
backup_new_tables.bat
```

File akan tersimpan di `backups/` folder

### Backup Tables Baru (Linux/Mac)

```bash
cd back-end/presensi-api/migrations
bash backup_new_tables.sh
```

### Restore dari Backup

```bash
# Restore data dari backup file
psql -h localhost -U postgres -d db_presenti -f backups/permission_backup.sql
```

## 🆘 Rollback

### Drop Semua Tables Baru

Jika ingin menghapus semua table yang baru dibuat:

```bash
psql -h localhost -U postgres -d db_presenti -f migrations/rollback.sql
```

⚠️ **WARNING**: Ini akan **MENGHAPUS SEMUA DATA** di 4 tabel baru!

### Drop Individual Tables

```bash
# Drop table tertentu
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS permission CASCADE;"
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS role_permission CASCADE;"
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS riwayat_presensi CASCADE;"
psql -h localhost -U postgres -d db_presenti -c "DROP TABLE IF EXISTS riwayat_kelas CASCADE;"
```

## 💡 Contoh Penggunaan

### Assign Permission ke Role Guru

```sql
-- Assign specific permissions ke guru
INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission
FROM role r, permission p
WHERE r.nama_role = 'guru'
  AND p.nama_permission IN (
    'dashboard_view',
    'presensi_view',
    'presensi_create',
    'presensi_edit',
    'jadwal_view',
    'informasi_view'
  )
ON CONFLICT (id_role, id_permission) DO NOTHING;
```

### Archive Presensi Lama

```sql
-- Copy data presensi ke riwayat sebelum delete
INSERT INTO riwayat_presensi (id_siswa, id_tahun_ajaran, id_kelas, id_mapel, tanggal_presensi, status_presensi)
SELECT p.id_siswa, p.id_tahun_ajaran, p.id_kelas, p.id_mapel, p.tanggal_presensi, p.status
FROM presensi p
JOIN tahun_ajaran ta ON p.id_tahun_ajaran = ta.id_tahun_ajaran
WHERE ta.status = 'selesai'  -- Only archive completed years
ON CONFLICT DO NOTHING;
```

### Archive Kelas Lama

```sql
-- Archive when processing class promotion
INSERT INTO riwayat_kelas (id_siswa, id_kelas_lama, id_kelas_baru, id_tahun_ajaran, tipe_perubahan, tanggal_perubahan)
VALUES (123, 5, 6, 1, 'naik_kelas', NOW());
```

## 🔐 Security Notes

1. **Foreign Key Constraints**: Semua tabel punya ON DELETE CASCADE untuk data integrity
2. **Unique Constraints**: Prevent duplicate permission assign ke role
3. **Indexes**: Semua critical columns punya index untuk performance
4. **Timestamps**: created_at & updated_at for audit trail
5. **ON CONFLICT**: Prevent duplicate inserts

## 📝 Next Steps

### 1. Di Go Backend

Update `config/database.go` untuk auto-register models:

```go
// Tambah imports
import _ "embed"

//go:embed migrations/master_migration.sql
var masterMigration string

// Di ConnectDB function - optional if using AutoMigrate
migrateErr := database.AutoMigrate(
    &models.Permission{},
    &models.RolePermission{},
    &models.RiwayatPresensi{},
    &models.RiwayatKelas{},
)
```

### 2. Di Frontend

Sudah done! UI untuk manage permissions sudah ada di `RolePermissionPage.js`

### 3. Dokumentasi

Lengkap sudah ada di `PERMISSION_SYSTEM.md`

## 🎯 Checklist

- ✅ Migration files created (001-004)
- ✅ Master migration script ready
- ✅ Rollback script ready
- ✅ Backup scripts (Windows & Linux)
- ✅ Default 48 permissions seeded
- ✅ Admin role assigned all permissions
- ✅ Foreign key constraints configured
- ✅ Indexes created for performance
- ✅ README documentation
- ✅ Go models created
- ✅ Frontend UI ready
- ✅ API endpoints ready

## 📞 Support

Jika ada error saat running migration:

1. **Check PostgreSQL is running**

   ```bash
   psql --version
   ```

2. **Check database exists**

   ```bash
   psql -U postgres -l | grep db_presenti
   ```

3. **Check user has permissions**

   ```bash
   psql -h localhost -U postgres -d db_presenti -c "SELECT version();"
   ```

4. **Run migration with verbose**
   ```bash
   psql -h localhost -U postgres -d db_presenti -f migrations/master_migration.sql -v ON_ERROR_STOP=1
   ```

---

**Created**: 2026-03-05  
**Version**: 1.0  
**Status**: ✅ Ready to use
