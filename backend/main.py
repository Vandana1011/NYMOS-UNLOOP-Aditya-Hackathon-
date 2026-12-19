
from fastapi import FastAPI

from backend.config import settings


app = FastAPI(
    title=settings.APP_NAME,
    description="UNLOOP - Digital Consumer Protection Platform",
    version="1.0.0",
)


@app.get("/")
def home():
    return {
        "message": "Welcome to UNLOOP API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": settings.APP_NAME
    }
