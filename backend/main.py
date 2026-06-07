from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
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

# Путь к папке frontend
_frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend'))



@app.get("/api/stats")
def get_stats():
    db = SessionLocal()
    try:
        return crud.get_stats(db)
    finally:
        db.close()


@app.get("/")
def root():
    """Главная страница — отдаём frontend/index.html"""
    index_file = os.path.join(_frontend_dir, 'index.html')
    if os.path.isfile(index_file):
        return FileResponse(index_file)
    return {"message": "Care Track Clinic MRMS API", "docs": "/docs", "version": "1.0.0"}


@app.get("/static/{file_path:path}")
def static_files_alias(file_path: str):
    """Запасной маршрут для статических файлов"""
    full_path = os.path.join(_frontend_dir, file_path)
    if os.path.isfile(full_path):
        return FileResponse(full_path)
    return FileResponse(os.path.join(_frontend_dir, 'index.html'))


# Монтируем статику frontend (css, js, изображения)
if os.path.isdir(_frontend_dir):
    app.mount("/", StaticFiles(directory=_frontend_dir, html=True), name="frontend")


@app.on_event("startup")
async def startup_event():
    """Автозаполнение БД при первом запуске"""
    from .seed_data import seed
    seed()
