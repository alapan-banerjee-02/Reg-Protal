package repositories

import (
	"backend/models"
	"gorm.io/gorm"
)

// RoleRepository defines database operations for roles
type RoleRepository interface {
	FindAll() ([]models.Role, error)
	FindByName(name string) (*models.Role, error)
}

type roleRepository struct {
	db *gorm.DB
}

// NewRoleRepository instantiates a new roleRepository
func NewRoleRepository(db *gorm.DB) RoleRepository {
	return &roleRepository{db: db}
}

func (r *roleRepository) FindAll() ([]models.Role, error) {
	var roles []models.Role
	err := r.db.Order("id asc").Find(&roles).Error
	return roles, err
}

func (r *roleRepository) FindByName(name string) (*models.Role, error) {
	var role models.Role
	err := r.db.Where("name = ?", name).First(&role).Error
	if err != nil {
		return nil, err
	}
	return &role, nil
}
