-- Migration: Create Permission Table
-- Date: 2026-03-05
-- Purpose: Master tabel untuk daftar permissions/hak akses

CREATE TABLE IF NOT EXISTS permission (
    id_permission SERIAL PRIMARY KEY,
    nama_permission VARCHAR(100) NOT NULL UNIQUE,
    deskripsi TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index untuk faster queries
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
