package models

import "time"

type Kelas struct {
	IDKelas       uint      `gorm:"primaryKey;column:id_kelas" json:"id_kelas"`
	NamaKelas     string    `gorm:"column:nama_kelas;type:varchar(50)" json:"nama_kelas"`
	Jenjang       string    `gorm:"column:jenjang;type:varchar(20)" json:"jenjang"`
	WaliKelas     uint      `gorm:"column:wali_kelas" json:"wali_kelas"`
	IDTahunAjaran uint      `gorm:"column:id_tahun_ajaran" json:"id_tahun_ajaran"`
	CreatedAt     time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt     time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (Kelas) TableName() string {
	return "kelas"
}
