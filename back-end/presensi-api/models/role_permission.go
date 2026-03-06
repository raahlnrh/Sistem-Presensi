package models

import "time"

type RolePermission struct {
	IDRolePermission uint      `gorm:"primaryKey;column:id_role_permission" json:"id_role_permission"`
	IDRole          uint      `gorm:"column:id_role;index" json:"id_role"`
	IDPermission    uint      `gorm:"column:id_permission;index" json:"id_permission"`
	CreatedAt       time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt       time.Time `gorm:"column:updated_at" json:"updated_at"`

	// Relationships
	Role       Role       `gorm:"foreignKey:IDRole" json:"role,omitempty"`
	Permission Permission `gorm:"foreignKey:IDPermission" json:"permission,omitempty"`
}

func (RolePermission) TableName() string {
	return "role_permission"
}
