from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from .database import engine
from . import models
from .routers import doctors, patients, diagnoses
from . import crud
from .database import SessionLocal

# Создаём таблицы
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Care Track Clinic — MRMS API",
    description="Система управления медицинскими картами клиники Care Track Clinic",
    version="1.0.0",
)

# CORS — разрешаем фронтенду обращаться к API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем роутеры
app.include_router(doctors.router)
app.include_router(patients.router)
app.include_router(diagnoses.router)

# Отдаём фронтенд через HTTP (для браузерного доступа)
_frontend_dir = os.path.join(os.path.dirname(__file__), '..', 'frontend')
if os.path.isdir(_frontend_dir):
    app.mount("/ui", StaticFiles(directory=_frontend_dir, html=True), name="frontend")



@app.get("/api/stats")
def get_stats():
    db = SessionLocal()
    try:
        return crud.get_stats(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "message": "Care Track Clinic MRMS API",
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.on_event("startup")
async def startup_event():
    """Автозаполнение БД при первом запуске"""
    from .seed_data import seed
    seed()
