package models

import "time"

type Guru struct {
	IDGuru       uint      `gorm:"primaryKey;column:id_guru" json:"id_guru"`
	NIP          string    `gorm:"column:nip;type:varchar(20);unique" json:"nip"`
	NamaGuru     string    `gorm:"column:nama_guru;type:varchar(50)" json:"nama_guru"`
	NoTelepon    string    `gorm:"column:no_telepon;type:varchar(20)" json:"no_telepon"`
	Agama        string    `gorm:"column:agama;type:varchar(30)" json:"agama"`
	Alamat       string    `gorm:"column:alamat;type:text" json:"alamat"`
	Status       string    `gorm:"column:status;type:varchar(10)" json:"status"`
	JenisKelamin string    `gorm:"column:jenis_kelamin;type:varchar(10)" json:"jenis_kelamin"`
	CreatedAt    time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt    time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (Guru) TableName() string {
	return "guru"
}
