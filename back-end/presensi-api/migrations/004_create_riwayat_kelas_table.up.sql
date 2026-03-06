-- Migration: Create RiwayatKelas Table
-- Date: 2026-03-05
-- Purpose: Archive/history tabel untuk data kelas siswa dari tahun ajaran sebelumnya

CREATE TABLE IF NOT EXISTS riwayat_kelas (
    id_riwayat_kelas SERIAL PRIMARY KEY,
    id_siswa INTEGER NOT NULL REFERENCES siswa(id_siswa) ON DELETE CASCADE,
    id_kelas_lama INTEGER REFERENCES kelas(id_kelas) ON DELETE SET NULL,
    id_kelas_baru INTEGER REFERENCES kelas(id_kelas) ON DELETE SET NULL,
    id_tahun_ajaran INTEGER NOT NULL REFERENCES tahun_ajaran(id_tahun_ajaran) ON DELETE CASCADE,
    tipe_perubahan VARCHAR(50), -- 'naik_kelas', 'mutasi', 'dropout', 'lainnya'
    tanggal_perubahan DATE,
    keterangan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes untuk faster queries
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_siswa ON riwayat_kelas(id_siswa);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tahun ON riwayat_kelas(id_tahun_ajaran);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tanggal ON riwayat_kelas(tanggal_perubahan);
CREATE INDEX IF NOT EXISTS idx_riwayat_kelas_tipe ON riwayat_kelas(tipe_perubahan);
