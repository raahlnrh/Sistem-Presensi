-- ============================================================================
-- MASTER MIGRATION SCRIPT - PERMISSION & HISTORY SYSTEM
-- ============================================================================
-- Run this file to create all new tables for permission system and history
-- Usage: psql -h localhost -U postgres -d db_presenti -f master_migration.sql
--
-- Tables created:
-- 1. permission - Master tabel permissions/hak akses
-- 2. role_permission - Junction table role dan permission
-- 3. riwayat_presensi - Archive presensi dari tahun sebelumnya
-- 4. riwayat_kelas - Archive data kelas siswa dari tahun sebelumnya
--
-- Created: 2026-03-05
-- ============================================================================

BEGIN TRANSACTION;

-- ============================================================================
-- 1. CREATE PERMISSION TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS permission (
    id_permission SERIAL PRIMARY KEY,
    nama_permission VARCHAR(100) NOT NULL UNIQUE,
    deskripsi TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_permission_nama ON permission(nama_permission);

-- Insert default permissions
INSERT INTO permission (nama_permission, deskripsi) VALUES
-- Dashboard
('dashboard_view', 'Lihat Dashboard'),

-- Siswa
('siswa_view', 'Lihat Daftar Siswa'),
('siswa_create', 'Buat Siswa Baru'),
('siswa_edit', 'Edit Data Siswa'),
('siswa_delete', 'Hapus Siswa'),

-- Guru
('guru_view', 'Lihat Daftar Guru'),
('guru_create', 'Buat Guru Baru'),
('guru_edit', 'Edit Data Guru'),
('guru_delete', 'Hapus Guru'),

-- Kelas
('kelas_view', 'Lihat Daftar Kelas'),
('kelas_create', 'Buat Kelas Baru'),
('kelas_edit', 'Edit Kelas'),
('kelas_delete', 'Hapus Kelas'),

-- Presensi
('presensi_view', 'Lihat Presensi'),
('presensi_create', 'Buat Presensi'),
('presensi_edit', 'Edit Presensi'),
('presensi_delete', 'Hapus Presensi'),

-- Jadwal Pelajaran
('jadwal_view', 'Lihat Jadwal Pelajaran'),
('jadwal_create', 'Buat Jadwal Pelajaran'),
('jadwal_edit', 'Edit Jadwal Pelajaran'),
('jadwal_delete', 'Hapus Jadwal Pelajaran'),

-- Mata Pelajaran
('mapel_view', 'Lihat Mata Pelajaran'),
('mapel_create', 'Buat Mata Pelajaran'),
('mapel_edit', 'Edit Mata Pelajaran'),
('mapel_delete', 'Hapus Mata Pelajaran'),

-- User
('user_view', 'Lihat Daftar User'),
('user_create', 'Buat User Baru'),
('user_edit', 'Edit Data User'),
('user_delete', 'Hapus User'),

-- Role
('role_view', 'Lihat Daftar Role'),
('role_create', 'Buat Role Baru'),
('role_edit', 'Edit Role'),
('role_delete', 'Hapus Role'),
('role_permission_manage', 'Kelola Permission Role'),

-- Informasi
('informasi_view', 'Lihat Informasi'),
('informasi_create', 'Buat Informasi'),
('informasi_edit', 'Edit Informasi'),
('informasi_delete', 'Hapus Informasi'),

-- Lokasi
('lokasi_view', 'Lihat Lokasi'),
('lokasi_create', 'Buat Lokasi'),
('lokasi_edit', 'Edit Lokasi'),
('lokasi_delete', 'Hapus Lokasi'),

-- Tahun Ajaran
('tahun_ajaran_view', 'Lihat Tahun Ajaran'),
('tahun_ajaran_create', 'Buat Tahun Ajaran'),
('tahun_ajaran_edit', 'Edit Tahun Ajaran'),
('tahun_ajaran_delete', 'Hapus Tahun Ajaran'),

-- Jam Pelajaran
('jam_view', 'Lihat Jam Pelajaran'),
('jam_create', 'Buat Jam Pelajaran'),
('jam_edit', 'Edit Jam Pelajaran'),
('jam_delete', 'Hapus Jam Pelajaran'),

-- Kenaikan Kelas
('kenaikan_kelas_view', 'Lihat Kenaikan Kelas'),
('kenaikan_kelas_process', 'Proses Kenaikan Kelas'),

-- Riwayat
('riwayat_presensi_view', 'Lihat Riwayat Presensi'),
('riwayat_kelas_view', 'Lihat Riwayat Kelas')
ON CONFLICT (nama_permission) DO NOTHING;

-- ============================================================================
-- 2. CREATE ROLE_PERMISSION TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS role_permission (
    id_role_permission SERIAL PRIMARY KEY,
    id_role INTEGER NOT NULL REFERENCES role(id_role) ON DELETE CASCADE,
    id_permission INTEGER NOT NULL REFERENCES permission(id_permission) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(id_role, id_permission)
);

CREATE INDEX IF NOT EXISTS idx_role_permission_role ON role_permission(id_role);
CREATE INDEX IF NOT EXISTS idx_role_permission_permission ON role_permission(id_permission);

-- Assign all permissions to admin role
INSERT INTO role_permission (id_role, id_permission)
SELECT r.id_role, p.id_permission
FROM role r, permission p
WHERE r.nama_role = 'admin'
ON CONFLICT (id_role, id_permission) DO NOTHING;

-- ============================================================================
-- 3. CREATE RIWAYAT_PRESENSI TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS riwayat_presensi (
    id_riwayat_presensi SERIAL PRIMARY KEY,
    id_presensi_asli INTEGER NOT NULL,
    id_siswa INTEGER NOT NULL REFERENCES siswa(id_siswa) ON DELETE CASCADE,
    id_jadwal INTEGER,
    id_kelas INTEGER NOT NULL REFERENCES kelas(id_kelas) ON DELETE SET NULL,
    id_tahun_ajaran INTEGER NOT NULL REFERENCES tahun_ajaran(id_tahun_ajaran) ON DELETE CASCADE,
    semester VARCHAR(10),
    tanggal_absen TIMESTAMP,
    waktu_absen TIMESTAMP,
    foto_absen VARCHAR(255),
    status VARCHAR(20),
    keterangan_absen TEXT,
    surat_izin VARCHAR(255),
    alasan_penolakan TEXT,
    batas_waktu_absen TIMESTAMP,
    id_keterangan_absen INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_siswa ON riwayat_presensi(id_siswa);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_tahun ON riwayat_presensi(id_tahun_ajaran);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_tanggal ON riwayat_presensi(tanggal_absen);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_status ON riwayat_presensi(status);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_semester ON riwayat_presensi(semester);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_kelas ON riwayat_presensi(id_kelas);

-- ============================================================================
-- 4. CREATE RIWAYAT_KELAS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS riwayat_kelas (
    id_riwayat_kelas SERIAL PRIMARY KEY,
    id_siswa INTEGER NOT NULL REFERENCES siswa(id_siswa) ON DELETE CASCADE,
    id_kelas_lama INTEGER REFERENCES kelas(id_kelas) ON DELETE SET NULL,
    id_kelas_baru INTEGER REFERENCES kelas(id_kelas) ON DELETE SET NULL,
    id_tahun_ajaran INTEGER NOT NULL REFERENCES tahun_ajaran(id_tahun_ajaran) ON DELETE CASCADE,
    tipe_perubahan VARCHAR(50),
    tanggal_perubahan DATE,
    keterangan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_siswa ON riwayat_kelas(id_siswa);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tahun ON riwayat_kelas(id_tahun_ajaran);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tanggal ON riwayat_kelas(tanggal_perubahan);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tipe ON riwayat_kelas(tipe_perubahan);

-- ============================================================================
-- COMMIT TRANSACTION
-- ============================================================================
COMMIT;

SELECT 'Migration completed successfully!' as status;
