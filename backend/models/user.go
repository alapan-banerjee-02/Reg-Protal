package models

import "time"

// User represents the admin user account model
type User struct {
	ID        uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	Username  string    `gorm:"type:varchar(50);not null;uniqueIndex" json:"username" binding:"required"`
	Email     string    `gorm:"type:varchar(100);not null;uniqueIndex" json:"email" binding:"required,email"`
	Password  string    `gorm:"type:varchar(255);not null" json:"-" binding:"required"`
	Role      string    `gorm:"type:varchar(50);not null" json:"role" binding:"required"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
