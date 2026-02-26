package models

import "time"

type MataPelajaran struct {
	IDMapel   uint      `gorm:"primaryKey;column:id_mapel" json:"id_mapel"`
	IDJenis   uint      `gorm:"column:id_jenis" json:"id_jenis"`
	KodeMapel string    `gorm:"column:kode_mapel;type:varchar(20)" json:"kode_mapel"`
	NamaMapel string    `gorm:"column:nama_mapel;type:varchar(100)" json:"nama_mapel"`
	CreatedAt time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (MataPelajaran) TableName() string {
	return "mata_pelajaran"
}
