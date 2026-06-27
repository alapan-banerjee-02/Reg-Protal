package repositories

import (
	"backend/models"
	"gorm.io/gorm"
)

// AuditRepository defines database operations for AuditLogs
type AuditRepository interface {
	Create(log *models.AuditLog) error
	FindAll(limit int) ([]models.AuditLog, error)
}

type auditRepository struct {
	db *gorm.DB
}

// NewAuditRepository instantiates a new auditRepository
func NewAuditRepository(db *gorm.DB) AuditRepository {
	return &auditRepository{db: db}
}

func (r *auditRepository) Create(log *models.AuditLog) error {
	return r.db.Create(log).Error
}

func (r *auditRepository) FindAll(limit int) ([]models.AuditLog, error) {
	var logs []models.AuditLog
	err := r.db.Preload("User").Order("created_at DESC").Limit(limit).Find(&logs).Error
	return logs, err
}
