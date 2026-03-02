package models

import "time"

type Presensi struct {
	IDPresensi         uint       `gorm:"primaryKey;column:id_presensi" json:"id_presensi"`
	IDSiswa            uint       `gorm:"column:id_siswa" json:"id_siswa"`
	IDJadwal           uint       `gorm:"column:id_jadwal" json:"id_jadwal"`
	TanggalAbsen       *time.Time `gorm:"column:tanggal_absen" json:"tanggal_absen"`
	WaktuAbsen         *time.Time `gorm:"column:waktu_absen" json:"waktu_absen"`
	FotoAbsen          string     `gorm:"column:foto_absen;type:varchar(255)" json:"foto_absen"`
	Status             string     `gorm:"column:status;type:varchar(20)" json:"status"`
	KeteranganAbsen    string     `gorm:"column:keterangan_absen;type:text" json:"keterangan_absen"`
	SuratIzin          string     `gorm:"column:surat_izin;type:varchar(255)" json:"surat_izin"`
	AlasanPenolakan    string     `gorm:"column:alasan_penolakan;type:text" json:"alasan_penolakan"`
	BatasWaktuAbsen    *time.Time `gorm:"column:batas_waktu_absen" json:"batas_waktu_absen"`
	IDKeteranganAbsen  *uint      `gorm:"column:id_keterangan_absen" json:"id_keterangan_absen"`
	CreatedAt          time.Time  `gorm:"column:created_at" json:"created_at"`
	UpdatedAt          time.Time  `gorm:"column:updated_at" json:"updated_at"`
}

func (Presensi) TableName() string {
	return "presensi"
}
