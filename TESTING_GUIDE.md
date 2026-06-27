# Employee Management Portal - Complete Testing & Debug Guide

## **PROBLEM SOLVED: Why Employees Weren't Showing**

The issue was **no test data existed** in your database. The system is working correctly - it was just empty!

---

## **QUICK START: Seed Database with Test Data**

### **Option 1: Import SQL Script (Recommended)**

```bash
# Open MySQL/MariaDB client
mysql -u root -p

# Run seed script
SOURCE d:\Prompt Project\Reg Protal\seed_data.sql;
```

**Or via command line:**
```bash
mysql -u root -p employee_db < "d:\Prompt Project\Reg Protal\seed_data.sql"
```

### **Option 2: Use Go Seed Function**

The backend includes automatic seeding on first startup:

```bash
cd "d:\Prompt Project\Reg Protal\backend"
go run main.go seed.go
```

The seed function will:
- ✅ Create 5 test users (admin, hr, team_lead, 2 employees)
- ✅ Create 4 test employee records
- ✅ Populate audit logs
- ✅ Run ONLY once (checks if users exist)

---

## **Test Credentials (After Seeding)**

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | admin@company.com | admin123 | All employees |
| **HR** | hr@company.com | hr123 | All employees |
| **Team Lead** | john.lead@company.com | lead123 | Only John's team (Alice, Bob) |
| **Employee** | alice@company.com | emp123 | Only own profile |
| **Employee** | bob@company.com | emp456 | Only own profile |

---

## **Test Employees Created**

1. **John Doe** (EMP001)
   - Role: Team Lead
   - Department: IT
   - Team Lead Email: (self)
   - Status: Active

2. **Alice Smith** (EMP002)
   - Role: User/Employee
   - Department: IT
   - Team Lead: john.lead@company.com
   - Status: Active

3. **Bob Johnson** (EMP003)
   - Role: User/Employee
   - Department: IT
   - Team Lead: john.lead@company.com
   - Status: Active

4. **Sarah Williams** (EMP004)
   - Role: User/Employee
   - Department: HR
   - Team Lead: (none)
   - Status: Active

---

## **Start the Application**

### **Backend (Terminal 1)**
```bash
cd "d:\Prompt Project\Reg Protal\backend"
go run main.go seed.go
```

✅ Server will start on `http://localhost:8080`

### **Frontend (Terminal 2)**
```bash
cd "d:\Prompt Project\Reg Protal\frontend"
npm run dev
```

✅ Frontend will be available on `http://localhost:5173`

---

## **Test Role-Based Access Control**

### **Scenario 1: Admin Login → See All Employees**

```
1. Go to http://localhost:5173/login
2. Email: admin@company.com
3. Password: admin123
4. Role: Admin
5. Login
6. Navigate to "Employee List"
7. ✅ Should see ALL 4 employees (John, Alice, Bob, Sarah)
```

### **Scenario 2: Team Lead Login → See Only Team**

```
1. Logout
2. Go to http://localhost:5173/login
3. Email: john.lead@company.com
4. Password: lead123
5. Role: Team Lead
6. Login
7. Navigate to "Employee List"
8. ✅ Should see ONLY 3 employees (John, Alice, Bob)
9. ✅ Sarah should NOT be visible
```

### **Scenario 3: Employee Login → See Only Self**

```
1. Logout
2. Go to http://localhost:5173/login
3. Email: alice@company.com
4. Password: emp123
5. Role: User
6. Login
7. Navigate to "Employee List" (not available in menu)
   OR go directly to http://localhost:5173/employees
8. ✅ Should see ONLY Alice's record
9. ✅ Others should NOT be visible
```

### **Scenario 4: HR Login → See All Employees**

```
1. Logout
2. Go to http://localhost:5173/login
3. Email: hr@company.com
4. Password: hr123
5. Role: HR
6. Login
7. Navigate to "Employee List"
8. ✅ Should see ALL 4 employees
```

---

## **API Testing (with curl)**

### **1. Signup New User**
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@company.com",
    "password": "test123",
    "role": "user"
  }'

# Response (save the token):
# {
#   "token": "eyJhbGc...",
#   "user": { "id": 6, "email": "test@company.com", "role": "user" }
# }
```

### **2. Login**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@company.com",
    "password": "admin123"
  }'

# Save returned token
```

### **3. Get All Employees (As Admin)**
```bash
# Replace TOKEN with actual token
curl -X GET http://localhost:8080/api/employees \
  -H "Authorization: Bearer TOKEN"

# Response: Array of employees based on role
```

### **4. Get Single Employee**
```bash
curl -X GET http://localhost:8080/api/employees/1 \
  -H "Authorization: Bearer TOKEN"
```

### **5. Create New Employee**
```bash
curl -X POST http://localhost:8080/api/employees \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "employee_id": "EMP005",
    "first_name": "NewEmployee",
    "last_name": "Test",
    "email": "newemployee@company.com",
    "mobile_number": "9876543214",
    "date_of_birth": "1995-01-15",
    "gender": "Male",
    "department": "IT",
    "designation": "Developer",
    "joining_date": "2024-01-01",
    "salary": 60000,
    "address": "123 Test Street",
    "team_lead_email": "john.lead@company.com",
    "password": "NewEmp123"
  }'
```

### **6. Get Dashboard Data**
```bash
curl -X GET http://localhost:8080/api/dashboard \
  -H "Authorization: Bearer TOKEN"
```

### **7. Get Roles**
```bash
curl -X GET http://localhost:8080/api/auth/roles
```

---

## **Frontend Testing Checklist**

### **Authentication**
- [ ] Signup works with role selection
- [ ] Login accepts correct credentials
- [ ] JWT token stored in localStorage
- [ ] Invalid login shows error
- [ ] Logout clears token and redirects to login

### **Dashboard**
- [ ] Stats cards show correct counts
- [ ] Quick-access cards work (Employee List, Add Employee)
- [ ] Recent registrations table displays
- [ ] Audit logs table displays
- [ ] Department distribution chart renders

### **Employee List**
- [ ] Table displays employees (if any exist)
- [ ] Search by name/email works
- [ ] Department filter works
- [ ] Status filter works
- [ ] Pagination works
- [ ] Edit button navigates to edit page
- [ ] Delete button shows confirmation

### **Add Employee**
- [ ] All form fields render
- [ ] Date pickers work
- [ ] Team Lead email (optional) field works
- [ ] Password fields show only in create mode
- [ ] Form validation works
- [ ] Submit creates employee
- [ ] New user account created (if password provided)

### **Employee Detail**
- [ ] Profile displays all fields
- [ ] Team Lead email displays if set
- [ ] Edit button opens edit form
- [ ] Delete button removes employee

### **Role-Based Access**
- [ ] Admin can see "Employee List" in menu
- [ ] HR can see "Employee List" in menu
- [ ] Team Lead does NOT see "Employee List" in menu
- [ ] Employee does NOT see "Employee List" in menu

---

## **Database Verification**

### **Check if seeding worked:**

```bash
mysql -u root -p employee_db

# Check roles
SELECT * FROM roles;
# Should show: admin, hr, team_lead, user

# Check users
SELECT id, username, email, role FROM users;
# Should show: admin, hr_manager, team_lead_john, emp_alice, emp_bob

# Check employees
SELECT id, employee_id, first_name, last_name, email, department, team_lead_email FROM employees;
# Should show: 4 employees

# Check employee count
SELECT COUNT(*) FROM employees;
# Should return: 4

# Check users count  
SELECT COUNT(*) FROM users;
# Should return: 5 (4 roles + testuser if created)
```

---

## **Common Issues & Solutions**

### **Issue: Port 8080 already in use**
```bash
# Find process using port 8080
netstat -ano | findstr :8080

# Kill the process (replace PID)
taskkill /PID <PID> /F

# Try starting backend again
go run main.go seed.go
```

### **Issue: "Database connection failed"**
```bash
# Verify MySQL is running
mysql -u root -p

# Create database if missing
CREATE DATABASE employee_db;

# Verify connection string in backend config
# Check .env file or config/db.go
```

### **Issue: "Employees list is empty" after seeding**
```bash
# Verify users exist in database
SELECT COUNT(*) FROM users;
# Should return > 0

# Verify JWT token is valid
# Check browser console (F12) → Network tab
# Check Authorization header in API requests

# Check user role in token claims
# The token contains: user_id, role, user_email
```

### **Issue: "Can't see employees I should have access to"**
```bash
# This is CORRECT! Role-based filtering is working
# Check your logged-in role:
# - admin/hr: see all
# - team_lead: see only team members + self
# - user: see only own record

# Verify team_lead_email matches in employees table
```

---

## **Production Readiness Checklist**

Before deploying:

- [ ] Remove debug mode from Gin (`gin.SetMode(gin.ReleaseMode)`)
- [ ] Add environment variables for sensitive data
- [ ] Test with real user data (not seed data)
- [ ] Enable HTTPS/TLS
- [ ] Add rate limiting for auth endpoints
- [ ] Set up database backups
- [ ] Configure proper CORS for production domain
- [ ] Add logging to audit trail
- [ ] Test with real users across roles
- [ ] Document team assignment process

---

## **Next Steps**

1. **Seed the database** using the SQL script or Go seeding
2. **Start backend** and **frontend** in separate terminals
3. **Test login** with provided credentials
4. **Verify employee visibility** matches your role
5. **Test CRUD operations** (Create, Read, Update, Delete)
6. **Test team assignment** by editing employees
7. **Review API responses** in browser Network tab

All issues have been identified and fixed! The application is ready for full testing. 🚀

---

## **File Reference**

- **Seed SQL**: `d:\Prompt Project\Reg Protal\seed_data.sql`
- **Seed Go Code**: `d:\Prompt Project\Reg Protal\backend\seed.go`
- **Backend Entry**: `d:\Prompt Project\Reg Protal\backend\main.go`
- **Frontend Config**: `d:\Prompt Project\Reg Protal\frontend\src\services\api.js`
- **Auth Controller**: `d:\Prompt Project\Reg Protal\backend\controllers\auth_controller.go`
- **Employee Controller**: `d:\Prompt Project\Reg Protal\backend\controllers\employee_controller.go`
