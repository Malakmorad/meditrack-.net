"""
Nannies & Healthcare API
FastAPI application for managing healthcare data for nannies
"""
import os
from pathlib import Path

from fastapi import FastAPI


def _load_local_env() -> None:
    """Load KEY=VALUE lines from `.env` next to the `app/` package (no extra deps)."""
    env_path = Path(__file__).resolve().parent.parent / ".env"
    if not env_path.is_file():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, val = line.partition("=")
        key, val = key.strip(), val.strip()
        if val[:1] in "\"'" and len(val) >= 2 and val[-1] == val[0]:
            val = val[1:-1]
        if key:
            os.environ.setdefault(key, val)


_load_local_env()
from fastapi.middleware.cors import CORSMiddleware
from app.routers import chat, tasks, emergency, first_aid

app = FastAPI(
    title="Nannies & Healthcare API",
    description="API for managing healthcare protocols, first aid procedures, emergency responses, and tasks for nannies",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])
app.include_router(emergency.router, prefix="/emergency", tags=["Emergency"])
app.include_router(first_aid.router, prefix="/first_aid", tags=["First Aid"])

@app.get("/", tags=["Root"])
async def root():
    """
    Root endpoint - API information
    """
    return {
        "message": "Welcome to Nannies & Healthcare API",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "chat": "/chat",
            "tasks": "/tasks",
            "emergency": "/emergency",
            "first_aid": "/first_aid"
        }
    }

@app.get("/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint
    """
    return {"status": "healthy"}
