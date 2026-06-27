package services

import (
	"backend/models"
	"backend/repositories"
	"errors"
	"fmt"
	"os"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// AuthService handles authentication-related business logic
type AuthService interface {
	Login(email, password string) (string, *models.User, error)
	Signup(username, email, password, role string) (string, *models.User, error)
	Logout(userID uint) error
	GetRoles() ([]models.Role, error)
	GenerateToken(userID uint, role, email string) (string, error)
}

type authService struct {
	userRepo   repositories.UserRepository
	roleRepo   repositories.RoleRepository
	auditRepo  repositories.AuditRepository
	empService EmployeeService
}

// NewAuthService instantiates a new authService
func NewAuthService(userRepo repositories.UserRepository, roleRepo repositories.RoleRepository, auditRepo repositories.AuditRepository, empService EmployeeService) AuthService {
	return &authService{userRepo: userRepo, roleRepo: roleRepo, auditRepo: auditRepo, empService: empService}
}

func (s *authService) Login(email, password string) (string, *models.User, error) {
	user, err := s.userRepo.FindByEmail(email)
	if err != nil {
		return "", nil, errors.New("invalid email or password")
	}

	if !s.checkPasswordHash(password, user.Password) {
		return "", nil, errors.New("invalid email or password")
	}

	token, err := s.GenerateToken(user.ID, user.Role, user.Email)
	if err != nil {
		return "", nil, err
	}

	s.recordAudit(user.ID, "LOGIN", fmt.Sprintf("User %s (%s) logged in", user.Username, user.Email))

	return token, user, nil
}

func (s *authService) Signup(username, email, password, role string) (string, *models.User, error) {
	if role == "" {
		return "", nil, errors.New("role is required")
	}

	roleModel, err := s.roleRepo.FindByName(role)
	if err != nil {
		// Allow signup when the roles table exists but has no entries yet.
		roles, roleErr := s.roleRepo.FindAll()
		if roleErr != nil || len(roles) > 0 {
			return "", nil, errors.New("invalid role selected")
		}
		roleModel = &models.Role{Name: role, DisplayName: role}
	}

	if _, err := s.userRepo.FindByEmail(email); err == nil {
		return "", nil, errors.New("email is already registered")
	} else if !errors.Is(err, gorm.ErrRecordNotFound) {
		return "", nil, err
	}

	hashedPassword, err := HashPassword(password)
	if err != nil {
		return "", nil, err
	}

	user := &models.User{
		Username: username,
		Email:    email,
		Password: hashedPassword,
		Role:     roleModel.Name,
	}

	if err := s.userRepo.Create(user); err != nil {
		return "", nil, err
	}

	roleName := strings.ToLower(roleModel.Name)
	if roleName == "user" || roleName == "team_lead" {
		if err := s.empService.CreateEmployeeForUser(user); err != nil {
			_ = s.userRepo.Delete(user.ID)
			return "", nil, err
		}
	}

	token, err := s.GenerateToken(user.ID, user.Role, user.Email)
	if err != nil {
		return "", nil, err
	}

	s.recordAudit(user.ID, "SIGNUP", fmt.Sprintf("User %s (%s) signed up with role %s", user.Username, user.Email, user.Role))

	return token, user, nil
}

func (s *authService) Logout(userID uint) error {
	user, err := s.userRepo.FindByID(userID)
	if err != nil {
		return errors.New("user not found")
	}

	s.recordAudit(userID, "LOGOUT", fmt.Sprintf("User %s (%s) logged out", user.Username, user.Email))
	return nil
}

func (s *authService) GetRoles() ([]models.Role, error) {
	return s.roleRepo.FindAll()
}

func (s *authService) recordAudit(userID uint, action, details string) {
	_ = s.auditRepo.Create(&models.AuditLog{
		UserID:  &userID,
		Action:  action,
		Details: details,
	})
}

func (s *authService) GenerateToken(userID uint, role, email string) (string, error) {
	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = "supersecretjwtkey12345"
	}

	claims := jwt.MapClaims{
		"user_id":    userID,
		"role":       role,
		"user_email": email,
		"exp":        time.Now().Add(time.Hour * 24).Unix(), // Valid for 24 hours
		"iat":        time.Now().Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(jwtSecret))
}

func (s *authService) checkPasswordHash(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

// HashPassword hashes a plain-text password using bcrypt
func HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(bytes), err
}
