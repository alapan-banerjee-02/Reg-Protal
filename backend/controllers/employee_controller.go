package controllers

import (
	"backend/models"
	"backend/services"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

// EmployeeController defines HTTP endpoints for employee management
type EmployeeController struct {
	empService services.EmployeeService
}

// NewEmployeeController instantiates a new EmployeeController
func NewEmployeeController(empService services.EmployeeService) *EmployeeController {
	return &EmployeeController{empService: empService}
}

// Create handles POST /api/employees
type CreateEmployeeInput struct {
	FirstName     string  `json:"first_name" binding:"required"`
	LastName      string  `json:"last_name" binding:"required"`
	Email         string  `json:"email" binding:"required,email"`
	MobileNumber  string  `json:"mobile_number" binding:"required"`
	DateOfBirth   string  `json:"date_of_birth" binding:"required"`
	Gender        string  `json:"gender" binding:"required"`
	Department    string  `json:"department" binding:"required"`
	Designation   string  `json:"designation" binding:"required"`
	JoiningDate   string  `json:"joining_date" binding:"required"`
	Salary        float64 `json:"salary" binding:"required,gt=0"`
	Address       string  `json:"address" binding:"required"`
	TeamLeadEmail string  `json:"team_lead_email" binding:"omitempty,email"`
	Status        string  `json:"status" binding:"required"`
	Password      string  `json:"password" binding:"omitempty,min=6"`
}

func (ctrl *EmployeeController) Create(c *gin.Context) {
	adminID := c.MustGet("user_id").(uint)

	var input CreateEmployeeInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if strings.TrimSpace(input.Password) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "password is required to create the linked user account"})
		return
	}

	dateOfBirth, err := time.Parse("2006-01-02", input.DateOfBirth)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date_of_birth format; use YYYY-MM-DD"})
		return
	}

	joiningDate, err := time.Parse("2006-01-02", input.JoiningDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid joining_date format; use YYYY-MM-DD"})
		return
	}

	emp := models.Employee{
		FirstName:     input.FirstName,
		LastName:      input.LastName,
		Email:         input.Email,
		MobileNumber:  input.MobileNumber,
		DateOfBirth:   models.CustomDate(dateOfBirth),
		Gender:        input.Gender,
		Department:    input.Department,
		Designation:   input.Designation,
		JoiningDate:   models.CustomDate(joiningDate),
		Salary:        input.Salary,
		Address:       input.Address,
		TeamLeadEmail: input.TeamLeadEmail,
		Status:        input.Status,
	}

	err = ctrl.empService.CreateEmployee(&emp, input.Password, adminID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":  "Employee created successfully",
		"employee": emp,
	})
}

// List handles GET /api/employees (Paginated with searching & filtering)
func (ctrl *EmployeeController) List(c *gin.Context) {
	userRole := c.GetString("user_role")
	userEmail := c.GetString("user_email")

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	department := c.Query("department")
	status := c.Query("status")

	employees, total, err := ctrl.empService.GetEmployeeList(page, limit, search, department, status, userRole, userEmail)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"employees": employees,
		"total":     total,
		"page":      page,
		"limit":     limit,
	})
}

// GetByID handles GET /api/employees/:id
func (ctrl *EmployeeController) GetByID(c *gin.Context) {
	idVal, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid employee record ID"})
		return
	}

	employee, err := ctrl.empService.GetEmployeeByID(uint(idVal))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Employee not found"})
		return
	}

	userRole := c.GetString("user_role")
	userEmail := c.GetString("user_email")
	lowerRole := strings.ToLower(userRole)

	if lowerRole == "team_lead" {
		if employee.TeamLeadEmail != userEmail && employee.Email != userEmail {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied to this employee record"})
			return
		}
	} else if lowerRole == "user" {
		if employee.Email != userEmail {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied to this employee record"})
			return
		}
	}

	c.JSON(http.StatusOK, employee)
}

// Update handles PUT /api/employees/:id
func (ctrl *EmployeeController) Update(c *gin.Context) {
	adminID := c.MustGet("user_id").(uint)
	idVal, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid employee record ID"})
		return
	}

	var input CreateEmployeeInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	dateOfBirth, err := time.Parse("2006-01-02", input.DateOfBirth)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date_of_birth format; use YYYY-MM-DD"})
		return
	}

	joiningDate, err := time.Parse("2006-01-02", input.JoiningDate)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid joining_date format; use YYYY-MM-DD"})
		return
	}

	emp := models.Employee{
		FirstName:     input.FirstName,
		LastName:      input.LastName,
		Email:         input.Email,
		MobileNumber:  input.MobileNumber,
		DateOfBirth:   models.CustomDate(dateOfBirth),
		Gender:        input.Gender,
		Department:    input.Department,
		Designation:   input.Designation,
		JoiningDate:   models.CustomDate(joiningDate),
		Salary:        input.Salary,
		Address:       input.Address,
		TeamLeadEmail: input.TeamLeadEmail,
		Status:        input.Status,
	}

	err = ctrl.empService.UpdateEmployee(uint(idVal), &emp, adminID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Employee updated successfully"})
}

// Delete handles DELETE /api/employees/:id
func (ctrl *EmployeeController) Delete(c *gin.Context) {
	adminID := c.MustGet("user_id").(uint)
	idVal, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid employee record ID"})
		return
	}

	err = ctrl.empService.DeleteEmployee(uint(idVal), adminID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Employee deleted successfully"})
}

// GetDashboard handles GET /api/dashboard
func (ctrl *EmployeeController) GetDashboard(c *gin.Context) {
	data, err := ctrl.empService.GetDashboardData()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}
