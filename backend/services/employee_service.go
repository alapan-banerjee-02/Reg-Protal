package services

import (
	"backend/models"
	"backend/repositories"
	"errors"
	"fmt"
	"strings"
	"time"

	"gorm.io/gorm"
)

// EmployeeService handles employee-related business logic
type EmployeeService interface {
	CreateEmployee(emp *models.Employee, password string, adminID uint) error
	CreateEmployeeForUser(user *models.User) error
	CreateUserForEmployee(emp *models.Employee, password string) error
	SyncMissingRecords() (int, int, error)
	GetEmployeeList(page, limit int, search, department, status, userRole, userEmail string) ([]models.Employee, int64, error)
	GetEmployeeByID(id uint) (*models.Employee, error)
	UpdateEmployee(id uint, emp *models.Employee, adminID uint) error
	DeleteEmployee(id uint, adminID uint) error
	GetDashboardData() (map[string]interface{}, error)
}

type employeeService struct {
	empRepo   repositories.EmployeeRepository
	userRepo  repositories.UserRepository
	auditRepo repositories.AuditRepository
}

// NewEmployeeService instantiates a new employeeService
func NewEmployeeService(empRepo repositories.EmployeeRepository, userRepo repositories.UserRepository, auditRepo repositories.AuditRepository) EmployeeService {
	return &employeeService{empRepo: empRepo, userRepo: userRepo, auditRepo: auditRepo}
}

func (s *employeeService) CreateEmployee(emp *models.Employee, password string, adminID uint) error {
	if password == "" {
		return errors.New("password is required to create the linked user account")
	}

	existing, err := s.empRepo.FindByEmail(emp.Email)
	if err == nil && existing != nil {
		return errors.New("email is already registered")
	} else if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}

	if err := s.CreateUserForEmployee(emp, password); err != nil {
		return err
	}

	maxID, err := s.empRepo.GetMaxID()
	if err != nil {
		_ = s.deleteUserByEmail(emp.Email)
		return err
	}
	emp.EmployeeID = fmt.Sprintf("EMP-%05d", maxID+1)

	if err = s.empRepo.Create(emp); err != nil {
		_ = s.deleteUserByEmail(emp.Email)
		return err
	}

	_ = s.auditRepo.Create(&models.AuditLog{
		UserID:  &adminID,
		Action:  "CREATE_EMPLOYEE",
		Details: fmt.Sprintf("Created employee %s %s (%s) with linked user account", emp.FirstName, emp.LastName, emp.EmployeeID),
	})

	return nil
}

// CreateUserForEmployee creates a portal login for an employee record.
func (s *employeeService) CreateUserForEmployee(emp *models.Employee, password string) error {
	if _, err := s.userRepo.FindByEmail(emp.Email); err == nil {
		return errors.New("a user account already exists for this email")
	} else if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}

	hashedPassword, err := HashPassword(password)
	if err != nil {
		return err
	}

	user := &models.User{
		Username: strings.TrimSpace(fmt.Sprintf("%s %s", emp.FirstName, emp.LastName)),
		Email:    emp.Email,
		Password: hashedPassword,
		Role:     roleFromDesignation(emp.Designation),
	}

	return s.userRepo.Create(user)
}

// SyncMissingRecords links orphaned users and employees by matching email.
func (s *employeeService) SyncMissingRecords() (usersCreated, employeesCreated int, err error) {
	const defaultPassword = "Welcome@123"

	var employees []models.Employee
	if err = s.empRepo.FindAllEmails(&employees); err != nil {
		return 0, 0, err
	}

	for i := range employees {
		emp := &employees[i]
		_, findErr := s.userRepo.FindByEmail(emp.Email)
		if findErr == nil {
			continue
		}
		if !errors.Is(findErr, gorm.ErrRecordNotFound) {
			return usersCreated, employeesCreated, findErr
		}

		if createErr := s.CreateUserForEmployee(emp, defaultPassword); createErr != nil {
			return usersCreated, employeesCreated, createErr
		}
		usersCreated++
	}

	var users []models.User
	if err = s.userRepo.FindByRoles(&users, "user", "team_lead"); err != nil {
		return usersCreated, employeesCreated, err
	}

	for i := range users {
		user := &users[i]
		_, findErr := s.empRepo.FindByEmail(user.Email)
		if findErr == nil {
			continue
		}
		if !errors.Is(findErr, gorm.ErrRecordNotFound) {
			return usersCreated, employeesCreated, findErr
		}

		if createErr := s.CreateEmployeeForUser(user); createErr != nil {
			return usersCreated, employeesCreated, createErr
		}
		employeesCreated++
	}

	return usersCreated, employeesCreated, nil
}

func (s *employeeService) deleteUserByEmail(email string) error {
	user, err := s.userRepo.FindByEmail(email)
	if err != nil {
		return err
	}
	return s.userRepo.Delete(user.ID)
}

func roleFromDesignation(designation string) string {
	if strings.Contains(strings.ToLower(designation), "team lead") {
		return "team_lead"
	}
	return "user"
}

// CreateEmployeeForUser creates an employee profile linked to a newly registered user account.
func (s *employeeService) CreateEmployeeForUser(user *models.User) error {
	existing, err := s.empRepo.FindByEmail(user.Email)
	if err == nil && existing != nil {
		return nil
	} else if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}

	firstName, lastName := splitUsername(user.Username)
	designation := "Employee"
	if strings.EqualFold(user.Role, "team_lead") {
		designation = "Team Lead"
	}

	now := time.Now().UTC()
	emp := &models.Employee{
		FirstName:    firstName,
		LastName:     lastName,
		Email:        user.Email,
		MobileNumber: "0000000000",
		DateOfBirth:  models.CustomDate(time.Date(1990, 1, 1, 0, 0, 0, 0, time.UTC)),
		Gender:       "Other",
		Department:   "Unassigned",
		Designation:  designation,
		JoiningDate:  models.CustomDate(now),
		Salary:       1,
		Address:      "To be updated",
		Status:       "Active",
	}

	maxID, err := s.empRepo.GetMaxID()
	if err != nil {
		return err
	}
	emp.EmployeeID = fmt.Sprintf("EMP-%05d", maxID+1)

	return s.empRepo.Create(emp)
}

func splitUsername(username string) (string, string) {
	parts := strings.Fields(strings.TrimSpace(username))
	if len(parts) == 0 {
		return "New", "User"
	}
	if len(parts) == 1 {
		return parts[0], "User"
	}
	return parts[0], strings.Join(parts[1:], " ")
}

func (s *employeeService) GetEmployeeList(page, limit int, search, department, status, userRole, userEmail string) ([]models.Employee, int64, error) {
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}
	return s.empRepo.FindAll(page, limit, search, department, status, userRole, userEmail)
}

func (s *employeeService) GetEmployeeByID(id uint) (*models.Employee, error) {
	return s.empRepo.FindByID(id)
}

func (s *employeeService) UpdateEmployee(id uint, emp *models.Employee, adminID uint) error {
	existing, err := s.empRepo.FindByID(id)
	if err != nil {
		return errors.New("employee not found")
	}

	// Email uniqueness check (excluding self)
	emailCheck, err := s.empRepo.FindByEmail(emp.Email)
	if err == nil && emailCheck != nil && emailCheck.ID != id {
		return errors.New("email is already in use by another employee")
	}

	// Update fields
	existing.FirstName = emp.FirstName
	existing.LastName = emp.LastName
	existing.Email = emp.Email
	existing.MobileNumber = emp.MobileNumber
	existing.DateOfBirth = emp.DateOfBirth
	existing.Gender = emp.Gender
	existing.Department = emp.Department
	existing.Designation = emp.Designation
	existing.JoiningDate = emp.JoiningDate
	existing.Salary = emp.Salary
	existing.Address = emp.Address
	existing.TeamLeadEmail = emp.TeamLeadEmail
	existing.Status = emp.Status

	err = s.empRepo.Update(existing)
	if err != nil {
		return err
	}

	// Create audit log
	_ = s.auditRepo.Create(&models.AuditLog{
		UserID:  &adminID,
		Action:  "UPDATE_EMPLOYEE",
		Details: fmt.Sprintf("Updated employee %s %s (%s)", existing.FirstName, existing.LastName, existing.EmployeeID),
	})

	return nil
}

func (s *employeeService) DeleteEmployee(id uint, adminID uint) error {
	existing, err := s.empRepo.FindByID(id)
	if err != nil {
		return errors.New("employee not found")
	}

	err = s.empRepo.Delete(id)
	if err != nil {
		return err
	}

	// Create audit log
	_ = s.auditRepo.Create(&models.AuditLog{
		UserID:  &adminID,
		Action:  "DELETE_EMPLOYEE",
		Details: fmt.Sprintf("Deleted employee %s %s (%s)", existing.FirstName, existing.LastName, existing.EmployeeID),
	})

	return nil
}

func (s *employeeService) GetDashboardData() (map[string]interface{}, error) {
	total, active, inactive, deptCounts, recent, err := s.empRepo.GetDashboardStats()
	if err != nil {
		return nil, err
	}

	// Load recent audit logs (last 8) for UI timeline
	recentLogs, _ := s.auditRepo.FindAll(8)

	data := map[string]interface{}{
		"total_employees":    total,
		"active_employees":   active,
		"inactive_employees": inactive,
		"department_counts":  deptCounts,
		"recent_employees":   recent,
		"recent_audit_logs":  recentLogs,
	}

	return data, nil
}
