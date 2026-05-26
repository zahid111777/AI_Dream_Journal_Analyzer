import sys
import os
import logging

# Ensure backend directory is on the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from database import engine, Base

# Import all models so they register with Base.metadata
from models.user import User
from models.dream import DreamEntry
from models.dream_analysis import DreamAnalysis
from models.dream_pattern import DreamPattern
from models.monthly_report import MonthlyReport
from models.chat_message import ChatMessage

# Create tables
Base.metadata.create_all(bind=engine)

# Import routers
from routers.auth import router as auth_router
from routers.dreams import router as dreams_router
from routers.analysis import router as analysis_router
from routers.analytics import router as analytics_router
from routers.patterns import router as patterns_router
from routers.reports import router as reports_router
from routers.chat import router as chat_router
from routers.settings import router as settings_router
from routers.admin import router as admin_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="AI Dream Journal Analyzer",
    description="An AI-powered dream journal that analyzes dreams for themes, symbols, and emotional tone.",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(dreams_router)
app.include_router(analysis_router)
app.include_router(analytics_router)
app.include_router(patterns_router)
app.include_router(reports_router)
app.include_router(chat_router)
app.include_router(settings_router)
app.include_router(admin_router)


@app.get("/")
def root():
    return {
        "message": "AI Dream Journal Analyzer API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
