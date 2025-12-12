from fastapi import FastAPI
from src.api import textbook_generation, content_upload, export
from src.database import init_db
from src.logging_config import log_info
from src.config import settings
import uvicorn
from datetime import datetime
import pytz


# Create FastAPI application instance
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="API for textbook generation feature",
    debug=settings.debug
)


# Include API routers
app.include_router(textbook_generation.router)
app.include_router(content_upload.router)
app.include_router(export.router)


@app.on_event("startup")
async def startup_event():
    """Initialize database and other resources on startup"""
    try:
        init_db()
        log_info("Application started successfully", {
            "app_name": settings.app_name,
            "version": settings.app_version,
            "debug": settings.debug
        })
    except Exception as e:
        log_info(f"Error during startup: {str(e)}")


@app.get("/")
async def root():
    """Root endpoint for health check"""
    return {
        "message": "Textbook Generation API",
        "status": "running",
        "version": settings.app_version
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "version": settings.app_version,
        "timestamp": datetime.now(pytz.utc).isoformat()
    }


if __name__ == "__main__":
    # Run the application with uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.debug,
        log_level="info" if not settings.debug else "debug"
    )