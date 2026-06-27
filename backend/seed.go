package main

import (
	"backend/models"
	"fmt"
	"log"
	"time"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func seedDatabase(db *gorm.DB) {
	log.Println("Starting database seed...")

	// Password hashes
	adminPwd, _ := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	hrPwd, _ := bcrypt.GenerateFromPassword([]byte("hr123"), bcrypt.DefaultCost)
	leadPwd, _ := bcrypt.GenerateFromPassword([]byte("lead123"), bcrypt.DefaultCost)
	empPwd1, _ := bcrypt.GenerateFromPassword([]byte("emp123"), bcrypt.DefaultCost)
	empPwd2, _ := bcrypt.GenerateFromPassword([]byte("emp456"), bcrypt.DefaultCost)

	// Users
	users := []models.User{
		{
			Username: "admin",
			Email:    "admin@company.com",
			Password: string(adminPwd),
			Role:     "admin",
		},
		{
			Username: "hr_manager",
			Email:    "hr@company.com",
			Password: string(hrPwd),
			Role:     "hr",
		},
		{
			Username: "team_lead_john",
			Email:    "john.lead@company.com",
			Password: string(leadPwd),
			Role:     "team_lead",
		},
		{
			Username: "emp_alice",
			Email:    "alice@company.com",
			Password: string(empPwd1),
			Role:     "user",
		},
		{
			Username: "emp_bob",
			Email:    "bob@company.com",
			Password: string(empPwd2),
			Role:     "user",
		},
	}

	for i := range users {
		if err := db.Create(&users[i]).Error; err != nil {
			log.Fatalf("Failed to create user %s: %v", users[i].Email, err)
		}
	}

	log.Printf("Created %d users", len(users))

	// Dates
	dob1 := time.Date(1990, 5, 15, 0, 0, 0, 0, time.UTC)
	dob2 := time.Date(1992, 8, 22, 0, 0, 0, 0, time.UTC)
	dob3 := time.Date(1988, 3, 10, 0, 0, 0, 0, time.UTC)

	joining1 := time.Date(2022, 1, 15, 0, 0, 0, 0, time.UTC)
	joining2 := time.Date(2023, 6, 1, 0, 0, 0, 0, time.UTC)
	joining3 := time.Date(2021, 3, 20, 0, 0, 0, 0, time.UTC)

	// Employees
	employees := []models.Employee{
		{
			EmployeeID:    "EMP001",
			FirstName:     "John",
			LastName:      "Doe",
			Email:         "john.lead@company.com",
			MobileNumber:  "9876543210",
			DateOfBirth:   models.CustomDate(dob3),
			Gender:        "Male",
			Department:    "IT",
			Designation:   "Team Lead",
			JoiningDate:   models.CustomDate(joining3),
			Salary:        95000,
			Address:       "123 Main Street, Tech City",
			TeamLeadEmail: "",
			Status:        "Active",
		},
		{
			EmployeeID:    "EMP002",
			FirstName:     "Alice",
			LastName:      "Smith",
			Email:         "alice@company.com",
			MobileNumber:  "9876543211",
			DateOfBirth:   models.CustomDate(dob1),
			Gender:        "Female",
			Department:    "IT",
			Designation:   "Senior Developer",
			JoiningDate:   models.CustomDate(joining1),
			Salary:        85000,
			Address:       "456 Oak Avenue, Tech City",
			TeamLeadEmail: "john.lead@company.com",
			Status:        "Active",
		},
		{
			EmployeeID:    "EMP003",
			FirstName:     "Bob",
			LastName:      "Johnson",
			Email:         "bob@company.com",
			MobileNumber:  "9876543212",
			DateOfBirth:   models.CustomDate(dob2),
			Gender:        "Male",
			Department:    "IT",
			Designation:   "Junior Developer",
			JoiningDate:   models.CustomDate(joining2),
			Salary:        55000,
			Address:       "789 Pine Road, Tech City",
			TeamLeadEmail: "john.lead@company.com",
			Status:        "Active",
		},
		{
			EmployeeID:    "EMP004",
			FirstName:     "Sarah",
			LastName:      "Williams",
			Email:         "sarah@company.com",
			MobileNumber:  "9876543213",
			DateOfBirth:   models.CustomDate(dob1),
			Gender:        "Female",
			Department:    "HR",
			Designation:   "HR Manager",
			JoiningDate:   models.CustomDate(joining1),
			Salary:        75000,
			Address:       "321 Elm Street, Tech City",
			TeamLeadEmail: "",
			Status:        "Active",
		},
	}

	for _, emp := range employees {
		if err := db.Create(&emp).Error; err != nil {
			log.Fatalf("Failed to create employee %s: %v", emp.Email, err)
		}
	}

	log.Printf("Created %d employees", len(employees))

	log.Println("Database seed completed successfully!")

	fmt.Println("\n========== SEED DATA CREATED ==========")
	fmt.Println("Admin: admin@company.com / admin123")
	fmt.Println("HR: hr@company.com / hr123")
	fmt.Println("Lead: john.lead@company.com / lead123")
	fmt.Println("Employee: alice@company.com / emp123")
	fmt.Println("Employee: bob@company.com / emp456")
	fmt.Println("=======================================")
}
