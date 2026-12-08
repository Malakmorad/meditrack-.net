# MediTrack (CareConnect)

A full-stack healthcare and caregiving booking platform, built as a graduation project.

## Features

- Registration and login with JWT authentication
- Client dashboard: services, bookings, calendar and profile
- Three-step booking flow and family member (dependent) management
- Employee dashboard: profile, reservations and calendar
- Admin approval or rejection of employees
- Face verification at the start of a session
- AI chatbot assistant

## Tech Stack

| Part | Technology | Port |
|------|------------|------|
| Frontend | Angular 19, Angular Material | 4200 |
| Backend API | ASP.NET Core 8, Entity Framework Core | 5160 |
| Database | SQL Server | |
| Face recognition | Python, Flask, DeepFace, OpenCV | 5000 |
| Chatbot | Python, FastAPI | 8010 |

## Getting Started

You need the .NET 8 SDK, Node.js, Python and SQL Server.

All paths below are inside `meditrack all1/meditrack all1/meditrack all/`.

### 1. Database

Run `CareConnect/integration_schema.sql` in SQL Server Management Studio, then set your connection string in `CareConnect/CareConnect/appsettings.json`.

### 2. Run each service in its own terminal

Backend:

```bash
cd CareConnect/CareConnect
dotnet run
```

Face recognition:

```bash
cd face_recognition_project/backend
pip install -r requirements.txt
python app.py
```

Chatbot:

```bash
cd chatbot/nannies_healthcare/nannies_healthcare
pip install fastapi uvicorn
python -m uvicorn app.main:app --port 8010
```

Frontend:

```bash
cd MEDITRACK_updated_v3/meditrack_work
npm install
npm start
```

Then open http://localhost:4200

