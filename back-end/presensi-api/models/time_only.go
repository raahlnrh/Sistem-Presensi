package models

import (
	"database/sql/driver"
	"fmt"
	"time"
)

// TimeOnly adalah custom type untuk menyimpan nilai waktu (HH:MM atau HH:MM:SS)
// agar bisa digunakan dengan kolom PostgreSQL bertipe "time" atau "timestamptz".
type TimeOnly struct {
	time.Time
}

// Format yang diterima saat parsing dari JSON / string
var timeFormats = []string{"15:04", "15:04:05"}

// UnmarshalJSON: parse string "08:00" dari request JSON
func (t *TimeOnly) UnmarshalJSON(data []byte) error {
	s := string(data)
	// Hapus tanda kutip dari JSON string
	if len(s) >= 2 && s[0] == '"' && s[len(s)-1] == '"' {
		s = s[1 : len(s)-1]
	}
	for _, f := range timeFormats {
		parsed, err := time.Parse(f, s)
		if err == nil {
			t.Time = parsed
			return nil
		}
	}
	return fmt.Errorf("TimeOnly: tidak dapat mem-parse waktu %q", s)
}

// MarshalJSON: kembalikan string "08:00" saat encode ke JSON
func (t TimeOnly) MarshalJSON() ([]byte, error) {
	return []byte(`"` + t.Time.Format("15:04") + `"`), nil
}

// Value: nilai yang dikirim ke database (sebagai string "HH:MM:SS")
func (t TimeOnly) Value() (driver.Value, error) {
	return t.Time.Format("15:04:05"), nil
}

// Scan: baca nilai dari database
func (t *TimeOnly) Scan(value interface{}) error {
	if value == nil {
		t.Time = time.Time{}
		return nil
	}
	switch v := value.(type) {
	case time.Time:
		t.Time = v
		return nil
	case string:
		for _, f := range timeFormats {
			parsed, err := time.Parse(f, v)
			if err == nil {
				t.Time = parsed
				return nil
			}
		}
		return fmt.Errorf("TimeOnly: tidak dapat mem-scan waktu %q", v)
	case []byte:
		s := string(v)
		for _, f := range timeFormats {
			parsed, err := time.Parse(f, s)
			if err == nil {
				t.Time = parsed
				return nil
			}
		}
		return fmt.Errorf("TimeOnly: tidak dapat mem-scan waktu %q", s)
	}
	return fmt.Errorf("TimeOnly: tipe tidak didukung %T", value)
}
