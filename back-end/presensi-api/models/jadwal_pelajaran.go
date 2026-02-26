package models

import "time"

type JadwalPelajaran struct {
	IDJadwal      uint      `gorm:"primaryKey;column:id_jadwal" json:"id_jadwal"`
	IDKelas       uint      `gorm:"column:id_kelas" json:"id_kelas"`
	IDMapel       uint      `gorm:"column:id_mapel" json:"id_mapel"`
	IDGuru        uint      `gorm:"column:id_guru" json:"id_guru"`
	IDJam         uint      `gorm:"column:id_jam" json:"id_jam"`
	IDTahunAjaran uint      `gorm:"column:id_tahun_ajaran" json:"id_tahun_ajaran"`
	Hari          string    `gorm:"column:hari" json:"hari"`
	CreatedAt     time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt     time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (JadwalPelajaran) TableName() string {
	return "jadwal_pelajaran"
}
