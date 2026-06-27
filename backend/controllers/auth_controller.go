package controllers

import (
	"backend/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

// AuthController exposes HTTP handler functions for admin authentications
type AuthController struct {
	authService services.AuthService
}

// NewAuthController instantiates a new AuthController
func NewAuthController(authService services.AuthService) *AuthController {
	return &AuthController{
		authService: authService,
	}
}

// LoginInput binds authentication request payload
type LoginInput struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// SignupInput binds authentication request payload for registration
type SignupInput struct {
	Username string `json:"username" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Role     string `json:"role" binding:"required"`
}

// Login handles POST /api/auth/login requests
func (ctrl *AuthController) Login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input formatting. Please provide a valid email and password."})
		return
	}

	token, user, err := ctrl.authService.Login(input.Email, input.Password)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user": gin.H{
			"id":       user.ID,
			"username": user.Username,
			"email":    user.Email,
			"role":     user.Role,
		},
	})
}

// Signup handles POST /api/auth/signup requests
func (ctrl *AuthController) Signup(c *gin.Context) {
	var input SignupInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid signup payload. Please fill in all required fields."})
		return
	}

	token, user, err := ctrl.authService.Signup(input.Username, input.Email, input.Password, input.Role)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"token": token,
		"user": gin.H{
			"id":       user.ID,
			"username": user.Username,
			"email":    user.Email,
			"role":     user.Role,
		},
	})
}

// GetRoles handles GET /api/auth/roles requests
func (ctrl *AuthController) GetRoles(c *gin.Context) {
	roles, err := ctrl.authService.GetRoles()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Unable to load role list"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"roles": roles})
}

// Logout handles POST /api/auth/logout requests (requires auth)
func (ctrl *AuthController) Logout(c *gin.Context) {
	userID := c.MustGet("user_id").(uint)
	if err := ctrl.authService.Logout(userID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Logged out successfully"})
}
