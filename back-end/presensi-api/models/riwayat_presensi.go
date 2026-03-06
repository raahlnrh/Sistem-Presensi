package models

import "time"

// RiwayatPresensi menyimpan arsip data presensi dari tahun ajaran sebelumnya.
// Ketika siswa naik kelas, data presensi lama dipindahkan ke tabel ini
// agar tabel presensi utama tetap ringan, tapi data historis tidak hilang.
type RiwayatPresensi struct {
	IDRiwayatPresensi uint       `gorm:"primaryKey;autoIncrement;column:id_riwayat_presensi" json:"id_riwayat_presensi"`
	IDPresensiAsli    uint       `gorm:"column:id_presensi_asli;not null" json:"id_presensi_asli"` // ID dari tabel presensi asli
	IDSiswa           uint       `gorm:"column:id_siswa;not null;index" json:"id_siswa"`
	IDJadwal          uint       `gorm:"column:id_jadwal" json:"id_jadwal"`
	IDKelas           uint       `gorm:"column:id_kelas;not null" json:"id_kelas"`                     // Kelas saat presensi diambil
	IDTahunAjaran     uint       `gorm:"column:id_tahun_ajaran;not null;index" json:"id_tahun_ajaran"` // Tahun ajaran saat presensi
	Semester          string     `gorm:"column:semester;type:varchar(10)" json:"semester"`             // Semester saat presensi (Ganjil/Genap)
	TanggalAbsen      *time.Time `gorm:"column:tanggal_absen" json:"tanggal_absen"`
	WaktuAbsen        *time.Time `gorm:"column:waktu_absen" json:"waktu_absen"`
	FotoAbsen         string     `gorm:"column:foto_absen;type:varchar(255)" json:"foto_absen"`
	Status            string     `gorm:"column:status;type:varchar(20)" json:"status"`
	KeteranganAbsen   string     `gorm:"column:keterangan_absen;type:text" json:"keterangan_absen"`
	SuratIzin         string     `gorm:"column:surat_izin;type:varchar(255)" json:"surat_izin"`
	AlasanPenolakan   string     `gorm:"column:alasan_penolakan;type:text" json:"alasan_penolakan"`
	BatasWaktuAbsen   *time.Time `gorm:"column:batas_waktu_absen" json:"batas_waktu_absen"`
	IDKeteranganAbsen *uint      `gorm:"column:id_keterangan_absen" json:"id_keterangan_absen"`
	CreatedAt         time.Time  `gorm:"column:created_at;autoCreateTime" json:"created_at"`
	ArchivedAt        time.Time  `gorm:"column:archived_at;autoCreateTime" json:"archived_at"` // Kapan data diarsipkan
}

func (RiwayatPresensi) TableName() string {
	return "riwayat_presensi"
}
