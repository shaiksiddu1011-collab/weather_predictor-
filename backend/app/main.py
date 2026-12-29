from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.auth import get_current_user, require_admin
from app.core.config import settings
from app.api.weather import router as weather_router

app = FastAPI(
    title="EarthSystem AI API",
    version="0.2.0",
    description="API foundation for the Earth-System AI research platform.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


app.include_router(weather_router, prefix="/api/v1")


@app.get("/health", tags=["health"])
def health():
    return {
        "status": "ok",
        "service": "earthsystem-ai-api",
        "version": app.version,
    }


@app.get("/api/v1/health", tags=["health"])
def versioned_health():
    # Report configuration presence only; never return credentials or secret values.
    return {
        "status": "ok",
        "api_version": "v1",
        "integrations": {
            "supabase_auth": settings.supabase_configured,
            "gemini": settings.gemini_configured,
        },
    }


@app.get("/api/v1/me", tags=["auth"])
async def current_user(user: dict = Depends(get_current_user)):
    return {
        "id": user["id"],
        "email": user.get("email"),
        "role": (user.get("app_metadata") or {}).get("role", "user"),
    }


@app.get("/api/v1/admin/health", tags=["admin"])
async def admin_health(user: dict = Depends(require_admin)):
    return {"status": "ok", "message": "Admin authorization verified."}
