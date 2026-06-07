# 🏥 Care Track Clinic — MRMS

> Система управления медицинскими картами (Medical Record Management System)

## Быстрый старт

### 1. Установка зависимостей

```bash
cd "Full Stack сайт"
pip install -r requirements.txt
```

### 2. Запуск бэкенда

```bash
uvicorn backend.main:app --reload --port 8000
```

База данных создаётся автоматически при первом запуске (`caretrack.db`).
Mock-данные загружаются автоматически (5 врачей, 15 пациентов, 19 диагнозов).

### 3. Открыть фронтенд

Откройте файл `frontend/index.html` в браузере.

### 4. Swagger UI

```
http://localhost:8000/docs
```

---

## Структура проекта

```
Full Stack сайт/
├── backend/
│   ├── main.py          # FastAPI приложение
│   ├── database.py      # SQLAlchemy + SQLite
│   ├── models.py        # Doctor, Patient, IllnessDiagnosis
│   ├── schemas.py       # Pydantic схемы
│   ├── crud.py          # CRUD операции
│   ├── seed_data.py     # Mock данные
│   └── routers/
│       ├── doctors.py
│       ├── patients.py
│       └── diagnoses.py
├── frontend/
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── api.js
│       ├── app.js
│       ├── dashboard.js
│       ├── doctors.js
│       ├── patients.js
│       └── diagnoses.js
└── requirements.txt
```

## API Endpoints

| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/stats` | Статистика дашборда |
| GET/POST | `/api/doctors/` | Врачи |
| GET/PUT/DELETE | `/api/doctors/{id}` | Врач по ID |
| GET/POST | `/api/patients/` | Пациенты |
| GET/PUT/DELETE | `/api/patients/{id}` | Пациент по ID |
| GET/POST | `/api/diagnoses/` | Диагнозы |
| GET/PUT/DELETE | `/api/diagnoses/{id}` | Диагноз по ID |
