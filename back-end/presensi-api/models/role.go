package models

import "time"

type Role struct {
	IDRole    uint      `gorm:"primaryKey;column:id_role" json:"id_role"`
	NamaRole  string    `gorm:"column:nama_role;type:varchar(30)" json:"nama_role"`
	CreatedAt time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (Role) TableName() string {
	return "role"
}
