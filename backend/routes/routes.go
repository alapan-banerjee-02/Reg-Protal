package routes

import (
	"backend/controllers"
	"backend/middleware"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

// SetupRouter initializes Gin router, mounts middleware, and registers routes
func SetupRouter(authCtrl *controllers.AuthController, empCtrl *controllers.EmployeeController, teamCtrl *controllers.TeamController) *gin.Engine {
	r := gin.Default()

	// Setup CORS configuration
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowHeaders = []string{"Origin", "Content-Length", "Content-Type", "Authorization"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
	r.Use(cors.New(config))

	// Serve Static Swagger Documentation
	r.StaticFile("/api/swagger.json", "./docs/swagger.json")

	api := r.Group("/api")
	{
		// Auth routes
		auth := api.Group("/auth")
		{
			auth.POST("/login", authCtrl.Login)
			auth.POST("/signup", authCtrl.Signup)
			auth.GET("/roles", authCtrl.GetRoles)
			auth.POST("/logout", middleware.AuthMiddleware(), authCtrl.Logout)
		}

		// Employee CRUD routes (JWT protected)
		employees := api.Group("/employees")
		employees.Use(middleware.AuthMiddleware())
		{
			employees.POST("", empCtrl.Create)
			employees.GET("", empCtrl.List)
			employees.GET("/:id", empCtrl.GetByID)
			employees.PUT("/:id", empCtrl.Update)
			employees.DELETE("/:id", empCtrl.Delete)
		}

		// Dashboard routes (JWT protected)
		dashboard := api.Group("/dashboard")
		dashboard.Use(middleware.AuthMiddleware())
		{
			dashboard.GET("", empCtrl.GetDashboard)
		}

		// Team assignment routes (admin and HR only)
		teams := api.Group("/teams")
		teams.Use(middleware.AuthMiddleware(), middleware.RequireRoles("admin", "hr"))
		{
			teams.GET("/leads", teamCtrl.GetTeamLeads)
			teams.GET("/employees", teamCtrl.ListEmployees)
			teams.PUT("/assign", teamCtrl.AssignTeam)
		}
	}

	return r
}
