package repositories

import (
	"backend/models"
	"gorm.io/gorm"
	"strings"
)

// EmployeeRepository defines database access operations for Employees
type EmployeeRepository interface {
	Create(employee *models.Employee) error
	FindAllEmails(employees *[]models.Employee) error
	FindAll(page, limit int, search, department, status, userRole, userEmail string) ([]models.Employee, int64, error)
	FindByID(id uint) (*models.Employee, error)
	FindByEmployeeID(empID string) (*models.Employee, error)
	FindByEmail(email string) (*models.Employee, error)
	Update(employee *models.Employee) error
	Delete(id uint) error
	GetDashboardStats() (int64, int64, int64, map[string]int64, []models.Employee, error)
	GetMaxID() (uint, error)
}

type employeeRepository struct {
	db *gorm.DB
}

// NewEmployeeRepository instantiates a new employeeRepository
func NewEmployeeRepository(db *gorm.DB) EmployeeRepository {
	return &employeeRepository{db: db}
}

func (r *employeeRepository) Create(employee *models.Employee) error {
	return r.db.Create(employee).Error
}

func (r *employeeRepository) FindAllEmails(employees *[]models.Employee) error {
	return r.db.Find(employees).Error
}

func (r *employeeRepository) FindAll(page, limit int, search, department, status, userRole, userEmail string) ([]models.Employee, int64, error) {
	var employees []models.Employee
	var total int64

	query := r.db.Model(&models.Employee{})

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.Where("first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR employee_id LIKE ?",
			searchPattern, searchPattern, searchPattern, searchPattern)
	}

	if department != "" {
		query = query.Where("department = ?", department)
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	lowerRole := strings.ToLower(userRole)
	if lowerRole == "team_lead" {
		query = query.Where("team_lead_email = ? OR email = ?", userEmail, userEmail)
	} else if lowerRole == "user" {
		query = query.Where("email = ?", userEmail)
	} else if lowerRole != "admin" && lowerRole != "hr" {
		query = query.Where("1 = 0")
	}

	// Count total matching records
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	// Paginate and Fetch
	offset := (page - 1) * limit
	err := query.Order("created_at DESC").Offset(offset).Limit(limit).Find(&employees).Error
	if err != nil {
		return nil, 0, err
	}

	return employees, total, nil
}

func (r *employeeRepository) FindByID(id uint) (*models.Employee, error) {
	var employee models.Employee
	err := r.db.First(&employee, id).Error
	if err != nil {
		return nil, err
	}
	return &employee, nil
}

func (r *employeeRepository) FindByEmployeeID(empID string) (*models.Employee, error) {
	var employee models.Employee
	err := r.db.Where("employee_id = ?", empID).First(&employee).Error
	if err != nil {
		return nil, err
	}
	return &employee, nil
}

func (r *employeeRepository) FindByEmail(email string) (*models.Employee, error) {
	var employee models.Employee
	err := r.db.Where("email = ?", email).First(&employee).Error
	if err != nil {
		return nil, err
	}
	return &employee, nil
}

func (r *employeeRepository) Update(employee *models.Employee) error {
	return r.db.Save(employee).Error
}

func (r *employeeRepository) Delete(id uint) error {
	return r.db.Delete(&models.Employee{}, id).Error
}

func (r *employeeRepository) GetMaxID() (uint, error) {
	var maxID *uint
	err := r.db.Model(&models.Employee{}).Select("MAX(id)").Scan(&maxID).Error
	if err != nil {
		return 0, err
	}
	if maxID == nil {
		return 0, nil
	}
	return *maxID, nil
}

func (r *employeeRepository) GetDashboardStats() (int64, int64, int64, map[string]int64, []models.Employee, error) {
	var total, active, inactive int64
	var recent []models.Employee

	r.db.Model(&models.Employee{}).Count(&total)
	r.db.Model(&models.Employee{}).Where("status = ?", "Active").Count(&active)
	r.db.Model(&models.Employee{}).Where("status = ?", "Inactive").Count(&inactive)

	// Group by department
	type DeptCount struct {
		Department string
		Count      int64
	}
	var deptCounts []DeptCount
	r.db.Model(&models.Employee{}).Select("department, count(*) as count").Group("department").Scan(&deptCounts)

	deptMap := make(map[string]int64)
	for _, dc := range deptCounts {
		if dc.Department != "" {
			deptMap[dc.Department] = dc.Count
		}
	}

	err := r.db.Order("created_at DESC").Limit(5).Find(&recent).Error

	return total, active, inactive, deptMap, recent, err
}
