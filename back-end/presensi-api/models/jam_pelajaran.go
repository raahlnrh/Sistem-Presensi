package models

import "time"

type JamPelajaran struct {
	IDJam      uint      `gorm:"primaryKey;column:id_jam" json:"id_jam"`
	JamKe      uint      `gorm:"column:jam_ke" json:"jam_ke"`
	JamMulai   string    `gorm:"column:jam_mulai;type:time" json:"jam_mulai"`
	JamSelesai string    `gorm:"column:jam_selesai;type:time" json:"jam_selesai"`
	CreatedAt  time.Time `gorm:"column:created_at" json:"created_at"`
	UpdatedAt  time.Time `gorm:"column:updated_at" json:"updated_at"`
}

func (JamPelajaran) TableName() string {
	return "jam_pelajaran"
}
