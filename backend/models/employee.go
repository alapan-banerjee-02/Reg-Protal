package models

import "time"

// Employee represents the employee record model
type Employee struct {
	ID            uint       `gorm:"primaryKey;autoIncrement" json:"id"`
	EmployeeID    string     `gorm:"type:varchar(20);not null;uniqueIndex" json:"employee_id"`
	FirstName     string     `gorm:"type:varchar(50);not null" json:"first_name" binding:"required"`
	LastName      string     `gorm:"type:varchar(50);not null" json:"last_name" binding:"required"`
	Email         string     `gorm:"type:varchar(100);not null;uniqueIndex" json:"email" binding:"required,email"`
	MobileNumber  string     `gorm:"type:varchar(15);not null" json:"mobile_number" binding:"required"`
	DateOfBirth   CustomDate `gorm:"type:date;not null" json:"date_of_birth" binding:"required"`
	Gender        string     `gorm:"type:varchar(10);not null" json:"gender" binding:"required"`
	Department    string     `gorm:"type:varchar(50);not null" json:"department" binding:"required"`
	Designation   string     `gorm:"type:varchar(50);not null" json:"designation" binding:"required"`
	JoiningDate   CustomDate `gorm:"type:date;not null" json:"joining_date" binding:"required"`
	Salary        float64    `gorm:"type:decimal(10,2);not null" json:"salary" binding:"required,gt=0"`
	Address       string     `gorm:"type:text;not null" json:"address" binding:"required"`
	TeamLeadEmail string     `gorm:"type:varchar(100)" json:"team_lead_email" binding:"omitempty,email"`
	Status        string     `gorm:"type:varchar(10);not null;default:'Active'" json:"status"`
	CreatedAt     time.Time  `json:"created_at"`
	UpdatedAt     time.Time  `json:"updated_at"`
}
