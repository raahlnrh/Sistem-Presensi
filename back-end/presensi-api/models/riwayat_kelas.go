package models

import "time"

// RiwayatKelas menyimpan riwayat perubahan kelas siswa.
// Digunakan untuk tracking perpindahan kelas, naik kelas, atau perubahan semester.
type RiwayatKelas struct {
	IDRiwayatKelas   uint       `gorm:"primaryKey;autoIncrement;column:id_riwayat_kelas" json:"id_riwayat_kelas"`
	IDSiswa          uint       `gorm:"column:id_siswa;not null;index" json:"id_siswa"`
	IDKelasLama      *uint      `gorm:"column:id_kelas_lama" json:"id_kelas_lama"`                    // Kelas sebelumnya (null jika baru masuk)
	IDKelasBaru      uint       `gorm:"column:id_kelas_baru;not null" json:"id_kelas_baru"`           // Kelas tujuan
	IDTahunAjaran    uint       `gorm:"column:id_tahun_ajaran;not null;index" json:"id_tahun_ajaran"` // Tahun ajaran saat perubahan
	TipePerubahan    string     `gorm:"column:tipe_perubahan;type:varchar(30)" json:"tipe_perubahan"` // "Masuk Baru", "Naik Kelas", "Pindah Kelas", "Perubahan Semester"
	TanggalPerubahan *time.Time `gorm:"column:tanggal_perubahan" json:"tanggal_perubahan"`
	Keterangan       string     `gorm:"column:keterangan;type:text" json:"keterangan"`
	CreatedAt        time.Time  `gorm:"column:created_at;autoCreateTime" json:"created_at"`
	UpdatedAt        time.Time  `gorm:"column:updated_at;autoUpdateTime" json:"updated_at"`
}

func (RiwayatKelas) TableName() string {
	return "riwayat_kelas"
}
