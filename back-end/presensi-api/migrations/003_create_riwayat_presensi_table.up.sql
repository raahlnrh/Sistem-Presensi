-- Migration: Create RiwayatPresensi Table
-- Date: 2026-03-06
-- Purpose: Archive/history tabel untuk presensi dari tahun ajaran sebelumnya
-- Kolom sesuai Go model RiwayatPresensi + kolom semester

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

-- Create indexes untuk faster queries
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_siswa ON riwayat_presensi(id_siswa);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_tahun ON riwayat_presensi(id_tahun_ajaran);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_tanggal ON riwayat_presensi(tanggal_absen);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_status ON riwayat_presensi(status);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_semester ON riwayat_presensi(semester);
CREATE INDEX IF NOT EXISTS idx_riwayat_presensi_kelas ON riwayat_presensi(id_kelas);
