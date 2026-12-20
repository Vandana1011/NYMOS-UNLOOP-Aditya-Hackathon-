
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer

from backend.config import settings
from backend.routes.auth import router as auth_router
from backend.routes.diary import router as diary_router
from backend.routes.decisions import router as decisions_router
from backend.routes.investigations import router as investigations_router
from backend.routes.intelligence import router as intelligence_router
from backend.routes.investigation_pipeline import router as investigation_pipeline_router
from backend.security.dependencies import get_current_user
from backend.database import check_database_connection, using_oracle


app = FastAPI(
    title=settings.APP_NAME,
    description="UNLOOP - Digital Consumer Protection Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(diary_router)
app.include_router(decisions_router)
app.include_router(investigations_router)
app.include_router(intelligence_router)
app.include_router(investigation_pipeline_router)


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
        "application": settings.APP_NAME,
        "database": "connected" if check_database_connection() else "unavailable",
        "database_backend": "oracle" if using_oracle() else "sqlite",
    }


@app.get("/protected")
def protected_route(current_user: dict = Depends(get_current_user)):
    return {
        "message": "You are authenticated!",
        "user_id": current_user
    }


bearer_scheme = HTTPBearer()
