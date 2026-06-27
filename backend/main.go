package main

import (
	"backend/config"
	"backend/controllers"
	"backend/models"
	"backend/repositories"
	"backend/routes"
	"backend/services"
	"log"
	"os"

	"github.com/joho/godotenv"
	"gorm.io/gorm"
)

func main() {
	// Load environment file
	_ = godotenv.Load()

	// Connect to database
	db := config.ConnectDB()

	// Run migrations
	log.Println("Running database migrations...")
	err := db.AutoMigrate(&models.User{}, &models.Employee{}, &models.AuditLog{}, &models.Role{})
	if err != nil {
		log.Fatalf("Migration failed: %v", err)
	}
	log.Println("Migrations completed successfully.")

	// Setup role repository
	roleRepo := repositories.NewRoleRepository(db)

	// Seed default roles only if the roles table is empty.
	var roleCount int64
	db.Model(&models.Role{}).Count(&roleCount)
	if roleCount == 0 {
		log.Println("Seeding default roles...")
		seedRoles := []models.Role{
			{Name: "admin", DisplayName: "Admin"},
			{Name: "hr", DisplayName: "HR"},
			{Name: "team_lead", DisplayName: "Team Lead"},
			{Name: "user", DisplayName: "User"},
		}
		for _, role := range seedRoles {
			if err := db.Create(&role).Error; err != nil {
				log.Fatalf("Seeding role failed: %v", err)
			}
		}
		log.Println("Default roles seeded.")
	}

	repairMissingUserRoles(db)
	removeSeedAuditLogs(db)

	// Seed sample data (only if no users exist)
	var userCount int64
	db.Model(&models.User{}).Count(&userCount)
	if userCount == 0 {
		log.Println("Seeding sample data...")
		seedDatabase(db)
	}

	// Setup repository layer
	userRepo := repositories.NewUserRepository(db)
	empRepo := repositories.NewEmployeeRepository(db)
	auditRepo := repositories.NewAuditRepository(db)

	// Setup services layer
	empServ := services.NewEmployeeService(empRepo, userRepo, auditRepo)
	syncUsersCreated, syncEmployeesCreated, syncErr := empServ.SyncMissingRecords()
	if syncErr != nil {
		log.Printf("User/employee sync warning: %v", syncErr)
	} else if syncUsersCreated > 0 || syncEmployeesCreated > 0 {
		log.Printf("Synced missing records: %d user(s) and %d employee(s) created", syncUsersCreated, syncEmployeesCreated)
		if syncUsersCreated > 0 {
			log.Println("Default password for auto-created user accounts: Welcome@123")
		}
	}
	authServ := services.NewAuthService(userRepo, roleRepo, auditRepo, empServ)

	// Setup controller layer
	authCtrl := controllers.NewAuthController(authServ)
	empCtrl := controllers.NewEmployeeController(empServ)
	teamServ := services.NewTeamService(empRepo, userRepo, auditRepo)
	teamCtrl := controllers.NewTeamController(teamServ)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	r := routes.SetupRouter(authCtrl, empCtrl, teamCtrl)
	log.Printf("Starting backend server on port %s...", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Server run failed: %v", err)
	}
}

func removeSeedAuditLogs(db *gorm.DB) {
	result := db.Where("details IN ?", []string{
		"Admin user login",
		"Created sample employees",
	}).Delete(&models.AuditLog{})
	if result.Error != nil {
		log.Printf("Unable to remove demo audit logs: %v", result.Error)
		return
	}
	if result.RowsAffected > 0 {
		log.Printf("Removed %d demo audit log entries", result.RowsAffected)
	}
}

func repairMissingUserRoles(db *gorm.DB) {
	var missingRoleCount int64
	if err := db.Model(&models.User{}).Where("role = '' OR role IS NULL").Count(&missingRoleCount).Error; err != nil {
		log.Printf("Unable to check for missing user roles: %v", err)
		return
	}

	if missingRoleCount == 0 {
		return
	}

	log.Printf("Repairing %d user records with missing role values", missingRoleCount)
	if err := db.Model(&models.User{}).
		Where("email = ? AND (role = '' OR role IS NULL)", "admin@company.com").
		Update("role", "admin").Error; err != nil {
		log.Printf("Failed to repair admin user role: %v", err)
	}

	if err := db.Model(&models.User{}).
		Where("(role = '' OR role IS NULL) AND email <> ?", "admin@company.com").
		Update("role", "user").Error; err != nil {
		log.Printf("Failed to repair blank user roles: %v", err)
	}
}
