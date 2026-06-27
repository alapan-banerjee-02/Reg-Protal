# Employee Registration Portal

A complete, full-stack Employee Registration Portal featuring a Go (Gin) backend API with GORM, a React (Vite + Material UI) frontend client, and a MySQL database. Admin management activities are tracked via audit logging.

---

## Folder Structure

```
Reg Protal/
├── backend/
│   ├── config/              # GORM database connection manager
│   ├── controllers/         # Gin HTTP route handlers
│   ├── docs/                # OpenAPI Swagger specifications
│   ├── middleware/          # JWT authorization and CORS filters
│   ├── models/              # GORM database schemas & CustomDate structures
│   ├── repositories/        # Database CRUD mappings
│   ├── routes/              # Routing configurations
│   ├── services/            # Hashing, validation, and token helpers
│   ├── .env                 # Backend local environment keys
│   ├── Dockerfile           # Multi-stage Golang docker container builder
│   └── main.go              # Setup entrypoint (run migrations and seeds)
├── frontend/
│   ├── src/
│   │   ├── components/      # Responsive Layout templates and PrivateRoute guards
│   │   ├── pages/           # Login, Dashboard, Forms, Lists, and Details views
│   │   ├── services/        # Axios API handlers (auto-appends bearer tokens)
│   │   ├── App.jsx          # Route paths mapping
│   │   ├── index.css        # Glassmorphic panels, scrollbars, animations
│   │   └── main.jsx         # MUI Theme settings loader
│   ├── .env                 # Frontend environment keys
│   ├── Dockerfile           # Multi-stage Node Nginx docker builder
│   ├── index.html           # Document template, loads Outfit/Jakarta fonts
│   ├── nginx.conf           # Router redirect rule configurations
│   ├── package.json         # NPM packages definitions
│   └── vite.config.js       # Vite server mappings
├── docker-compose.yml       # Orchestrates DB, Backend, and Frontend containers
├── schema.sql               # MySQL database initialization script
└── README.md                # Documentation guide
```

---

## Tech Stack

- **Frontend**: React.js (Vite), React Router (v6), Material UI (v5), Axios, Recharts, Canvas Confetti.
- **Backend**: Go (Golang) 1.20+, Gin Web Framework, GORM, Go-JWT, Bcrypt.
- **Database**: MySQL 8.0.

---

## Seed Credentials

Upon database migration, the portal automatically seeds the following credentials:
- **Email**: `admin@company.com`
- **Password**: `admin123`

---

## Setup and Running

Ensure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Option 1: Run via Docker Compose (Recommended)

1. Open your terminal at the project root directory.
2. Run the following command:
   ```bash
   docker-compose up --build
   ```
3. Once running, access the portal in your browser:
   - **Frontend Application**: [http://localhost](http://localhost) (or port 80)
   - **Backend API Endpoints**: [http://localhost:8080](http://localhost:8080)
   - **Swagger JSON Specification**: [http://localhost:8080/api/swagger.json](http://localhost:8080/api/swagger.json)

---

### Option 2: Run Locally (Standalone)

#### Prerequisites
- Go 1.20+ installed
- Node.js (v18+) and NPM installed
- MySQL Server running on port `3306`

#### 1. Database Setup
1. Create a database named `employee_db` in MySQL.
2. If desired, import `schema.sql` into the database. (The backend will also auto-migrate these tables automatically).

#### 2. Run Backend
1. Go into the backend directory:
   ```bash
   cd backend
   ```
2. Verify environmental variables in `.env` match your local MySQL configuration.
3. Start the server (dependencies will install automatically):
   ```bash
   go run main.go
   ```
4. The backend API will start on port `8080`.

#### 3. Run Frontend
1. Open a new terminal in the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Access the React app at [http://localhost:5173](http://localhost:5173).

---

## API Documentation Summary

All core APIs are grouped under `/api` and protected by JWT Bearer tokens:

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/login` | Authenticate admin user, return JWT and profile | No |
| **POST** | `/api/auth/logout` | Terminate session, write audit logout trail | Yes |
| **GET** | `/api/dashboard` | Fetch KPI stats, department groups, and audit trails | Yes |
| **GET** | `/api/employees` | Fetch and query employees (paginated, searched) | Yes |
| **POST** | `/api/employees` | Register new employee (auto-generate ID) | Yes |
| **GET** | `/api/employees/:id` | Fetch full details of a specific employee | Yes |
| **PUT** | `/api/employees/:id` | Update employee profile records | Yes |
| **DELETE** | `/api/employees/:id` | Delete employee and write audit trail | Yes |
