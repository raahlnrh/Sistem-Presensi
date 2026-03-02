package services

import (
	"math"
	"presensi-api/config"
	"presensi-api/models"
)

// =====================
// CRUD KeteranganAbsenLokasi
// =====================

func GetAllKeteranganAbsenLokasi() ([]models.KeteranganAbsenLokasi, error) {
	var data []models.KeteranganAbsenLokasi
	err := config.DB.Find(&data).Error
	return data, err
}

func GetKeteranganAbsenLokasiByID(id uint) (models.KeteranganAbsenLokasi, error) {
	var data models.KeteranganAbsenLokasi
	err := config.DB.First(&data, id).Error
	return data, err
}

func CreateKeteranganAbsenLokasi(data models.KeteranganAbsenLokasi) error {
	return config.DB.Create(&data).Error
}

func UpdateKeteranganAbsenLokasi(id uint, data models.KeteranganAbsenLokasi) error {
	return config.DB.Model(&models.KeteranganAbsenLokasi{}).Where("id_keterangan_absen = ?", id).Updates(map[string]interface{}{
		"nama_keterangan": data.NamaKeterangan,
		"latitude":        data.Latitude,
		"longitude":       data.Longitude,
		"radius":          data.Radius,
	}).Error
}

func DeleteKeteranganAbsenLokasi(id uint) error {
	return config.DB.Delete(&models.KeteranganAbsenLokasi{}, id).Error
}

// =====================
// Validasi Lokasi
// =====================

// ValidasiLokasi mengecek apakah koordinat user berada dalam radius salah satu lokasi.
// Mengembalikan true + id lokasi jika dalam radius, false jika di luar.
func ValidasiLokasi(lat, lng float64) (bool, *uint, string, error) {
	lokasiList, err := GetAllKeteranganAbsenLokasi()
	if err != nil {
		return false, nil, "", err
	}

	// Jika tidak ada lokasi yang di-set, izinkan presensi (tidak ada batasan)
	if len(lokasiList) == 0 {
		return true, nil, "Tidak ada lokasi yang diatur", nil
	}

	for _, lok := range lokasiList {
		distance := haversine(lat, lng, lok.Latitude, lok.Longitude)
		if distance <= lok.Radius {
			id := lok.IDKeteranganAbsen
			return true, &id, lok.NamaKeterangan, nil
		}
	}

	return false, nil, "Anda berada di luar area sekolah", nil
}

// ValidasiLokasiByID mengecek apakah koordinat user berada dalam radius lokasi tertentu.
func ValidasiLokasiByID(lat, lng float64, idLokasi uint) (bool, string, float64, error) {
	lokasi, err := GetKeteranganAbsenLokasiByID(idLokasi)
	if err != nil {
		return false, "", 0, err
	}

	distance := haversine(lat, lng, lokasi.Latitude, lokasi.Longitude)
	if distance <= lokasi.Radius {
		return true, lokasi.NamaKeterangan, distance, nil
	}

	return false, lokasi.NamaKeterangan, distance, nil
}

// haversine menghitung jarak antara dua titik koordinat (dalam meter)
func haversine(lat1, lon1, lat2, lon2 float64) float64 {
	const R = 6371000 // radius bumi dalam meter

	dLat := degreesToRadians(lat2 - lat1)
	dLon := degreesToRadians(lon2 - lon1)

	a := math.Sin(dLat/2)*math.Sin(dLat/2) +
		math.Cos(degreesToRadians(lat1))*math.Cos(degreesToRadians(lat2))*
			math.Sin(dLon/2)*math.Sin(dLon/2)

	c := 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))

	return R * c
}

func degreesToRadians(degrees float64) float64 {
	return degrees * math.Pi / 180
}
