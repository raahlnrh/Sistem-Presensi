package models

type KeteranganAbsenLokasi struct {
	IDKeteranganAbsen uint    `gorm:"primaryKey;column:id_keterangan_absen" json:"id_keterangan_absen"`
	NamaKeterangan    string  `gorm:"column:nama_keterangan;type:varchar(255)" json:"nama_keterangan"`
	Longitude         float64 `gorm:"column:longitude;type:double precision" json:"longitude"`
	Latitude          float64 `gorm:"column:latitude;type:double precision" json:"latitude"`
	Radius            float64 `gorm:"column:radius;type:double precision;default:100" json:"radius"` // radius dalam meter
}

func (KeteranganAbsenLokasi) TableName() string {
	return "keterangan_absen_lokasi"
}
