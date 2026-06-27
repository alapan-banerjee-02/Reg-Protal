package models

import (
	"database/sql/driver"
	"fmt"
	"strings"
	"time"
)

// CustomDate handles YYYY-MM-DD formatted date fields
type CustomDate time.Time

// UnmarshalJSON parses YYYY-MM-DD string into time.Time
func (cd *CustomDate) UnmarshalJSON(b []byte) error {
	s := strings.Trim(string(b), "\"")
	if s == "" || s == "null" {
		return nil
	}
	t, err := time.Parse("2006-01-02", s)
	if err != nil {
		return err
	}
	*cd = CustomDate(t)
	return nil
}

// MarshalJSON formats CustomDate into YYYY-MM-DD string
func (cd CustomDate) MarshalJSON() ([]byte, error) {
	t := time.Time(cd)
	if t.IsZero() {
		return []byte("null"), nil
	}
	return []byte(fmt.Sprintf("\"%s\"", t.Format("2006-01-02"))), nil
}

// Value returns database value for CustomDate
func (cd CustomDate) Value() (driver.Value, error) {
	t := time.Time(cd)
	if t.IsZero() {
		return nil, nil
	}
	return t.Format("2006-01-02"), nil
}

// Scan scans database value into CustomDate
func (cd *CustomDate) Scan(value interface{}) error {
	if value == nil {
		return nil
	}
	switch v := value.(type) {
	case time.Time:
		*cd = CustomDate(v)
		return nil
	case []byte:
		t, err := time.Parse("2006-01-02 15:04:05", string(v))
		if err != nil {
			t, err = time.Parse("2006-01-02", string(v))
		}
		if err != nil {
			return err
		}
		*cd = CustomDate(t)
		return nil
	case string:
		t, err := time.Parse("2006-01-02 15:04:05", v)
		if err != nil {
			t, err = time.Parse("2006-01-02", v)
		}
		if err != nil {
			return err
		}
		*cd = CustomDate(t)
		return nil
	default:
		return fmt.Errorf("cannot scan %T into CustomDate", value)
	}
}
