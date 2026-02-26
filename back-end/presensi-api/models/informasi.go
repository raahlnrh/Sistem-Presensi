package models

import "time"

type Informasi struct {
	IDInformasi   uint      `gorm:"primaryKey;column:id_informasi" json:"id_informasi"`
	Judul         string    `gorm:"column:judul;type:varchar(255)" json:"judul"`
	Isi           string    `gorm:"column:isi;type:text" json:"isi"`
	File          string    `gorm:"column:file;type:varchar(255)" json:"file"`
	TargetJenjang string    `gorm:"column:target_jenjang;type:varchar(10)" json:"target_jenjang"`
	IDGuru        uint      `gorm:"column:id_guru" json:"id_guru"`
	CreatedAt     time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt     time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (Informasi) TableName() string {
	return "informasi"
}
