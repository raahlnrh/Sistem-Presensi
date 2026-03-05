package models

import "time"

type TahunAjaran struct {
	IDTahunAjaran uint      `gorm:"primaryKey;column:id_tahun_ajaran" json:"id_tahun_ajaran"`
	TahunMulai    int       `gorm:"column:tahun_mulai;not null;uniqueIndex:idx_tahun_semester" json:"tahun_mulai"`
	TahunSelesai  int       `gorm:"column:tahun_selesai;not null;uniqueIndex:idx_tahun_semester" json:"tahun_selesai"`
	Semester      string    `gorm:"column:semester;type:varchar(10);uniqueIndex:idx_tahun_semester" json:"semester"`
	Status        string    `gorm:"column:status;type:varchar(10)" json:"status"`
	CreatedAt     time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt     time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (TahunAjaran) TableName() string {
	return "tahun_ajaran"
}
