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


## Demo




https://github.com/user-attachments/assets/91e40202-dcc2-4a69-b536-bf5019466516



https://github.com/user-attachments/assets/87268a6f-38aa-47e3-92c2-7133b3afb7e2



https://github.com/user-attachments/assets/0aacba0d-51e0-4484-a8bc-9e7914832135



https://github.com/user-attachments/assets/9303ca58-28c5-48b0-8b97-0fa0abf617e6


<img width="1366" height="768" alt="WhatsApp Image 2026-06-20 at 5 12 33 AM(2)" src="https://github.com/user-attachments/assets/27350c06-0f7e-4518-be0a-1fa37fb8e7ea" />
<img width="1366" height="768" alt="WhatsApp Image 2026-06-20 at 5 12 33 AM(1)" src="https://github.com/user-attachments/assets/c44b01b6-977e-497a-99c9-ec44c260c283" />
<img width="1366" height="768" alt="WhatsApp Image 2026-06-20 at 5 13 11 AM(3)" src="https://github.com/user-attachments/assets/48d9450a-0c5a-4b18-9789-01bedc23c5bb" />
<img width="1366" height="768" alt="WhatsApp Image 2026-06-20 at 5 13 11 AM(1)" src="https://github.com/user-attachments/assets/ed6d0bed-5eec-4472-9b1a-c8f16e690b42" />
