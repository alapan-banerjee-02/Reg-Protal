package services

import (
	"backend/models"
	"backend/repositories"
	"errors"
	"fmt"
	"strings"

	"gorm.io/gorm"
)

// TeamService handles team lead assignment operations.
type TeamService interface {
	GetTeamLeads() ([]models.User, error)
	GetEmployeesForAssignment(page, limit int, search string) ([]models.Employee, int64, error)
	AssignTeam(employeeIDs []uint, teamLeadEmail string, actorID uint) error
}

type teamService struct {
	empRepo   repositories.EmployeeRepository
	userRepo  repositories.UserRepository
	auditRepo repositories.AuditRepository
}

// NewTeamService instantiates a new teamService.
func NewTeamService(empRepo repositories.EmployeeRepository, userRepo repositories.UserRepository, auditRepo repositories.AuditRepository) TeamService {
	return &teamService{empRepo: empRepo, userRepo: userRepo, auditRepo: auditRepo}
}

func (s *teamService) GetTeamLeads() ([]models.User, error) {
	var leads []models.User
	if err := s.userRepo.FindByRoles(&leads, "team_lead"); err != nil {
		return nil, err
	}
	return leads, nil
}

func (s *teamService) GetEmployeesForAssignment(page, limit int, search string) ([]models.Employee, int64, error) {
	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 50
	}
	return s.empRepo.FindAll(page, limit, search, "", "", "admin", "")
}

func (s *teamService) AssignTeam(employeeIDs []uint, teamLeadEmail string, actorID uint) error {
	if len(employeeIDs) == 0 {
		return errors.New("at least one employee must be selected")
	}

	teamLeadEmail = strings.TrimSpace(teamLeadEmail)
	unassign := teamLeadEmail == ""

	if !unassign {
		lead, err := s.userRepo.FindByEmail(teamLeadEmail)
		if err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return errors.New("selected team lead was not found")
			}
			return err
		}
		if !strings.EqualFold(lead.Role, "team_lead") {
			return errors.New("selected user is not a team lead")
		}
	}

	updated := 0
	for _, employeeID := range employeeIDs {
		employee, err := s.empRepo.FindByID(employeeID)
		if err != nil {
			return errors.New("one or more selected employees were not found")
		}

		if !unassign && strings.EqualFold(employee.Email, teamLeadEmail) {
			return fmt.Errorf("employee %s cannot be assigned to themselves as team lead", employee.Email)
		}

		previousLead := employee.TeamLeadEmail
		if unassign {
			employee.TeamLeadEmail = ""
		} else {
			employee.TeamLeadEmail = teamLeadEmail
		}

		if err := s.empRepo.Update(employee); err != nil {
			return err
		}
		updated++

		action := "ASSIGN_TEAM"
		details := fmt.Sprintf("Assigned %s %s (%s) to team lead %s", employee.FirstName, employee.LastName, employee.EmployeeID, teamLeadEmail)
		if unassign {
			action = "UNASSIGN_TEAM"
			details = fmt.Sprintf("Removed team lead assignment for %s %s (%s); previous lead: %s", employee.FirstName, employee.LastName, employee.EmployeeID, previousLead)
		}

		_ = s.auditRepo.Create(&models.AuditLog{
			UserID:  &actorID,
			Action:  action,
			Details: details,
		})
	}

	if updated == 0 {
		return errors.New("no employees were updated")
	}

	return nil
}
