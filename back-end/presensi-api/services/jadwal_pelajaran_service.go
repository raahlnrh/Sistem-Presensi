package services

import (
	"presensi-api/config"
	"presensi-api/models"
)

// JadwalEnriched adalah DTO jadwal pelajaran dengan data relasi lengkap
type JadwalEnriched struct {
	IDJadwal   uint   `json:"id_jadwal"`
	Hari       string `json:"hari"`
	NamaMapel  string `json:"nama_mapel"`
	NamaGuru   string `json:"nama_guru"`
	NamaKelas  string `json:"nama_kelas"`
	Jenjang    string `json:"jenjang"`
	JamMulai   string `json:"jam_mulai"`
	JamSelesai string `json:"jam_selesai"`
	JamKe      uint   `json:"jam_ke"`
}

// GetJadwalEnriched mengembalikan jadwal pelajaran dengan data relasi,
// bisa difilter berdasarkan id_kelas, id_guru, dan/atau hari.
func GetJadwalEnriched(idKelas, idGuru uint, hari string) ([]JadwalEnriched, error) {
	var results []JadwalEnriched

	query := config.DB.Table("jadwal_pelajaran AS jp").
		Select(`jp.id_jadwal, jp.hari,
			mp.nama_mapel,
			g.nama_guru,
			k.nama_kelas,
			k.jenjang,
			jm.jam_mulai,
			jm.jam_selesai,
			jm.jam_ke`).
		Joins("LEFT JOIN mata_pelajaran mp ON mp.id_mapel = jp.id_mapel").
		Joins("LEFT JOIN guru g ON g.id_guru = jp.id_guru").
		Joins("LEFT JOIN kelas k ON k.id_kelas = jp.id_kelas").
		Joins("LEFT JOIN jam_pelajaran jm ON jm.id_jam = jp.id_jam")

	if idKelas > 0 {
		query = query.Where("jp.id_kelas = ?", idKelas)
	}
	if idGuru > 0 {
		query = query.Where("jp.id_guru = ?", idGuru)
	}
	if hari != "" {
		query = query.Where("jp.hari = ?", hari)
	}

	err := query.Order("jm.jam_mulai ASC").Find(&results).Error
	return results, err
}

func GetAllJadwalPelajaran() ([]models.JadwalPelajaran, error) {
	var data []models.JadwalPelajaran
	err := config.DB.Find(&data).Error
	return data, err
}

func GetJadwalPelajaranByID(id uint) (models.JadwalPelajaran, error) {
	var data models.JadwalPelajaran
	err := config.DB.First(&data, id).Error
	return data, err
}

func CreateJadwalPelajaran(data models.JadwalPelajaran) error {
	return config.DB.Create(&data).Error
}

func UpdateJadwalPelajaran(id uint, data models.JadwalPelajaran) error {
	return config.DB.Model(&models.JadwalPelajaran{}).Where("id_jadwal = ?", id).Updates(data).Error
}

func DeleteJadwalPelajaran(id uint) error {
	return config.DB.Delete(&models.JadwalPelajaran{}, id).Error
}
