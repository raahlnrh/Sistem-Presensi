package models

import "time"

type Permission struct {
	IDPermission  uint      `gorm:"primaryKey;column:id_permission" json:"id_permission"`
	NamaPermission string    `gorm:"column:nama_permission;type:varchar(100)" json:"nama_permission"`
	Deskripsi     string    `gorm:"column:deskripsi;type:text" json:"deskripsi"`
	CreatedAt     time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt     time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (Permission) TableName() string {
	return "permission"
}
