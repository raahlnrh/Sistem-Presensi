package models

import "time"

type User struct {
	ID        uint      `gorm:"primaryKey;column:id" json:"id"`
	Username  string    `gorm:"column:username;type:varchar(80)" json:"username"`
	Email     string    `gorm:"column:email;type:varchar(100);unique" json:"email"`
	Password  string    `gorm:"column:password;type:text" json:"password,omitempty"`
	RoleID    uint      `gorm:"column:role_id" json:"role_id"`
	CreatedAt time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (User) TableName() string {
	return "users"
}
