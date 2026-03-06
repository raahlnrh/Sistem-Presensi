package services

import (
	"fmt"
	"presensi-api/config"
	"presensi-api/models"
)

func GetAllJamPelajaran() ([]models.JamPelajaran, error) {
	var data []models.JamPelajaran
	err := config.DB.Find(&data).Error
	return data, err
}

func GetJamPelajaranByID(id uint) (models.JamPelajaran, error) {
	var data models.JamPelajaran
	err := config.DB.First(&data, id).Error
	return data, err
}

// isJamKeUnique checks if jam_ke is unique, excluding the given excludeID (0 = no exclusion)
func isJamKeUnique(jamKe uint, excludeID uint) (bool, error) {
	var count int64
	q := config.DB.Model(&models.JamPelajaran{}).Where("jam_ke = ?", jamKe)
	if excludeID > 0 {
		q = q.Where("id_jam != ?", excludeID)
	}
	err := q.Count(&count).Error
	return count == 0, err
}

func CreateJamPelajaran(data models.JamPelajaran) error {
	unique, err := isJamKeUnique(data.JamKe, 0)
	if err != nil {
		return err
	}
	if !unique {
		return fmt.Errorf("Jam ke %d sudah ada, tidak boleh duplikat", data.JamKe)
	}
	return config.DB.Create(&data).Error
}

func UpdateJamPelajaran(id uint, data models.JamPelajaran) error {
	unique, err := isJamKeUnique(data.JamKe, id)
	if err != nil {
		return err
	}
	if !unique {
		return fmt.Errorf("Jam ke %d sudah ada, tidak boleh duplikat", data.JamKe)
	}
	return config.DB.Model(&models.JamPelajaran{}).Where("id_jam = ?", id).Updates(data).Error
}

func DeleteJamPelajaran(id uint) error {
	return config.DB.Delete(&models.JamPelajaran{}, id).Error
}

// BulkReplaceJamPelajaran deletes all existing jam_pelajaran and inserts new ones
func BulkReplaceJamPelajaran(items []models.JamPelajaran) error {
	// Check for duplicate jam_ke within the input
	seen := make(map[uint]bool)
	for _, item := range items {
		if seen[item.JamKe] {
			return fmt.Errorf("Duplikat jam_ke %d dalam data import", item.JamKe)
		}
		seen[item.JamKe] = true
	}

	tx := config.DB.Begin()
	if tx.Error != nil {
		return tx.Error
	}

	// Delete all existing jam pelajaran
	if err := tx.Where("1=1").Delete(&models.JamPelajaran{}).Error; err != nil {
		tx.Rollback()
		return err
	}

	// Insert all new items
	for _, item := range items {
		item.IDJam = 0 // Let DB auto-generate ID
		if err := tx.Create(&item).Error; err != nil {
			tx.Rollback()
			return err
		}
	}

	return tx.Commit().Error
}
