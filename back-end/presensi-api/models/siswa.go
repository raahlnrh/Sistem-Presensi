package models

import "time"

type Siswa struct {
	IDSiswa            uint       `gorm:"primaryKey;column:id_siswa" json:"id_siswa"`
	NamaSiswa          string     `gorm:"column:nama_siswa;type:varchar(100)" json:"nama_siswa"`
	NISN               string     `gorm:"column:nisn;type:varchar(30);unique" json:"nisn"`
	FotoSiswa          string     `gorm:"column:foto_siswa;type:varchar(255)" json:"foto_siswa"`
	NoOrangTua         string     `gorm:"column:no_orangtua;type:varchar(20)" json:"no_orangtua"`
	JenisKelamin       string     `gorm:"column:jenis_kelamin;type:varchar(10)" json:"jenis_kelamin"`
	TempatLahir        string     `gorm:"column:tempat_lahir;type:varchar(100)" json:"tempat_lahir"`
	TanggalLahir       *time.Time `gorm:"column:tanggal_lahir" json:"tanggal_lahir"`
	Alamat             string     `gorm:"column:alamat;type:text" json:"alamat"`
	NamaOrangTua       string     `gorm:"column:nama_orangtua;type:varchar(100)" json:"nama_orangtua"`
	PekerjaanOrangTua  string     `gorm:"column:pekerjaan_orangtua;type:varchar(100)" json:"pekerjaan_orangtua"`
	PendidikanOrangTua string     `gorm:"column:pendidikan_orangtua;type:varchar(100)" json:"pendidikan_orangtua"`
	Email              string     `gorm:"column:email;type:varchar(100)" json:"email"`
	IDKelas            uint       `gorm:"column:id_kelas" json:"id_kelas"`
	CreatedAt          time.Time  `gorm:"column:created_at" json:"created_at"`
	UpdatedAt          time.Time  `gorm:"column:updated_at" json:"updated_at"`
}

func (Siswa) TableName() string {
	return "siswa"
}
