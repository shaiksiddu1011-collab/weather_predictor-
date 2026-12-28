from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings

app = FastAPI(
    title="EarthSystem AI API",
    version="0.1.0",
    description="API foundation for the Earth-System AI research platform.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.get("/health", tags=["health"])
def health():
    return {"status": "ok", "service": "earthsystem-ai-api", "version": "0.1.0"}

@app.get("/api/v1/health", tags=["health"])
def versioned_health():
    return {"status": "ok", "api_version": "v1"}
