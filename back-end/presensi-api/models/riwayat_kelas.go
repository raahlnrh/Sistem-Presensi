package models

import "time"

type RiwayatKelas struct {
	IDRiwayat     uint      `gorm:"primaryKey;autoIncrement;column:id_riwayat" json:"id_riwayat"`
	IDSiswa       uint      `gorm:"column:id_siswa;not null;index" json:"id_siswa"`
	IDKelas       uint      `gorm:"column:id_kelas;not null" json:"id_kelas"`
	IDTahunAjaran uint      `gorm:"column:id_tahun_ajaran;not null" json:"id_tahun_ajaran"`
	Keterangan    string    `gorm:"column:keterangan;type:varchar(50)" json:"keterangan"` // "Awal", "Naik Kelas", "Pindah"
	CreatedAt     time.Time `gorm:"column:created_at;autoCreateTime" json:"created_at"`
}

func (RiwayatKelas) TableName() string {
	return "riwayat_kelas"
}
