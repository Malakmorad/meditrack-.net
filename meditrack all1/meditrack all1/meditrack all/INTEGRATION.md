# MediTrack - Unified Integration Guide

## Project Structure (After Integration)

| Component | Path | Port |
|-----------|------|------|
| **Main Frontend** | `meditrack_work/` | 4200 |
| **Backend API** | `CareConnect/` | 5160 |
| **Face Recognition** | `face_recognition_project/backend/` | 5000 |
| **AI Chatbot** | `chatbot/nannies_healthcare/` | 8010 |
| **Database Backup** | `Backup/CareConnect.bak` | SQL Server |
| **Integration SQL** | `CareConnect/integration_schema.sql` | - |

> **Note:** `MEDITRACK_updated_v3/` admin module was merged into `meditrack_work/`. Use only `meditrack_work` as the main frontend.

---

## Quick Start (Development)

### 1. Database Setup

```powershell
# Option A: Restore backup
# In SSMS: Restore Database > CareConnect from Backup\CareConnect.bak

# Option B: Run integration schema (creates new tables + FaceEmbedding column)
# Open CareConnect\integration_schema.sql in SSMS and execute
```

### 2. Start All Services

Double-click `START_ALL.bat` or run manually:

```powershell
# Terminal 1 - Backend
cd CareConnect\CareConnect
dotnet run

# Terminal 2 - Face Recognition
cd face_recognition_project\backend
pip install flask flask-cors opencv-python numpy pyodbc deepface
python app.py

# Terminal 3 - Chatbot
cd chatbot\nannies_healthcare\nannies_healthcare
pip install fastapi uvicorn
python -m uvicorn app.main:app --host 127.0.0.1 --port 8010 --reload

# Terminal 4 - Frontend
cd meditrack_work
npm install
npm start
```

Open: http://localhost:4200

---

## API Integration Map

```
Frontend (4200) ──proxy──► CareConnect API (5160)
                         ├── /api/Auth          Login/Register
                         ├── /api/Employee      Employee profile
                         ├── /api/admin/employees  Admin approve/reject
                         ├── /api/Bookings      Client bookings + sessions
                         └── /api/Dependents    Client family members

Frontend ──proxy──► Face API (5000)
                         ├── /api/face/enroll   Register employee face
                         └── /api/face/verify   Verify face at session start

Frontend ──proxy──► Chatbot (8010)
                         └── /api/chat/message  AI assistant
```

---

## User Flows

### Client
1. Register/Login → `/client`
2. Add dependents → Book employee → Status: pending
3. AI Chatbot available via floating button 💬

### Employee
1. Register → Complete profile → Admin approves
2. After approval → Enroll face at `/face-enroll`
3. Receive booking requests → Accept
4. At session time → Face verify → Session starts (`in_progress`)

### Admin
1. Login at `/admin-login`
2. Review employee applications → Approve/Reject
3. On approve → Employee gets credentials + must enroll face

---

## Deployment Options

### Option 1: Single Server (Recommended for small scale)

```
┌─────────────────────────────────────┐
│           Windows/Linux VPS          │
│  ┌─────────┐  ┌──────────────────┐  │
│  │ IIS/Nginx│  │ SQL Server       │  │
│  │         │  │ CareConnect DB   │  │
│  │ :80/:443│  │                  │  │
│  └────┬────┘  └──────────────────┘  │
│       │                              │
│  Angular (static) + API reverse proxy│
│  Face Python service (internal:5000) │
│  Chatbot FastAPI (internal:8010)     │
└─────────────────────────────────────┘
```

Steps:
1. Publish Angular: `ng build --configuration production`
2. Publish .NET: `dotnet publish -c Release`
3. Deploy static files + API to IIS or Nginx
4. Run Python services as Windows Services or systemd units
5. Configure reverse proxy routes in `nginx.conf`

### Option 2: Split Database Server

```
App Server (Frontend + APIs)  ──►  DB Server (SQL Server only)
```

- Move connection string to environment variable
- Update `appsettings.Production.json`:
  ```json
  "ConnectionStrings": {
    "defaultConnection": "Server=YOUR_DB_IP;Database=CareConnect;User Id=...;Password=...;TrustServerCertificate=True"
  }
  ```

### Option 3: Cloud (Azure)

- **SQL Database**: Azure SQL (restore `.bak` or run migration script)
- **API**: Azure App Service (.NET 8)
- **Frontend**: Azure Static Web Apps or App Service
- **Face/Chatbot**: Azure Container Instances or separate App Service (Python)

---

## Test Checklist

| Feature | Status | Notes |
|---------|--------|-------|
| Client Register/Login | ✅ Wired | Needs backend + roles seeded |
| Employee Register | ✅ Wired | API `/api/Auth/register?role=Employee` |
| Admin Dashboard | ✅ Merged | Mock overview stats remain |
| Admin Approve Employee | ✅ Wired | `/api/admin/employees/accept/{id}` |
| Client Dependents | ✅ Wired | `/api/Dependents` |
| Client Bookings | ✅ Wired | `/api/Bookings` |
| Employee Accept Booking | ✅ Wired | Updates booking status |
| Face Enroll | ✅ Wired | Needs Python + camera |
| Face Verify + Session | ✅ Wired | On accepted booking |
| AI Chatbot | ✅ Wired | Needs FastAPI on 8010 |
| Services Catalog | ⚠️ Partial | Mock data in frontend |
| Provider Profiles | ⚠️ Partial | Mock data |
| Payments | ❌ Not implemented | DB model only |
| Reviews/Messages | ❌ Not implemented | DB model only |
| GPS Tracking | ❌ Not implemented | DB model only |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| CORS errors | Backend CORS enabled for localhost:4200 |
| 401 on bookings | Login first, token stored in localStorage |
| Face API fails | Run `integration_schema.sql`, check Python deps |
| Chatbot offline | Start FastAPI on port 8010 |
| Role not found | Backend seeds roles on startup |
| EmployeeID error | Fixed: uses `Id` column in Employees table |
