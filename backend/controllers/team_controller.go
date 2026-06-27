package controllers

import (
	"backend/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

// TeamController defines HTTP endpoints for team assignment.
type TeamController struct {
	teamService services.TeamService
}

// NewTeamController instantiates a new TeamController.
func NewTeamController(teamService services.TeamService) *TeamController {
	return &TeamController{teamService: teamService}
}

// AssignTeamInput binds team assignment request payload.
type AssignTeamInput struct {
	EmployeeIDs   []uint `json:"employee_ids" binding:"required,min=1"`
	TeamLeadEmail string `json:"team_lead_email"`
}

// GetTeamLeads handles GET /api/teams/leads
func (ctrl *TeamController) GetTeamLeads(c *gin.Context) {
	leads, err := ctrl.teamService.GetTeamLeads()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"team_leads": leads})
}

// ListEmployees handles GET /api/teams/employees
func (ctrl *TeamController) ListEmployees(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))
	search := c.Query("search")

	employees, total, err := ctrl.teamService.GetEmployeesForAssignment(page, limit, search)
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

// AssignTeam handles PUT /api/teams/assign
func (ctrl *TeamController) AssignTeam(c *gin.Context) {
	actorID := c.MustGet("user_id").(uint)

	var input AssignTeamInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request. Select at least one employee."})
		return
	}

	if err := ctrl.teamService.AssignTeam(input.EmployeeIDs, input.TeamLeadEmail, actorID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Team assignment updated successfully"})
}
