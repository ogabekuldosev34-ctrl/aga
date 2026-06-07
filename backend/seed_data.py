"""
Скрипт заполнения базы данных тестовыми данными.
Запуск: python -m backend.seed_data
"""
from datetime import date
from .database import SessionLocal, engine
from . import models

def seed():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Проверяем, уже заполнена ли база
    if db.query(models.Doctor).count() > 0:
        print("✅ База данных уже содержит данные. Пропускаем заполнение.")
        db.close()
        return

    print("🌱 Заполняем базу данных тестовыми данными...")

    # ─── Врачи ────────────────────────────────────────────────────────────────
    doctors_data = [
        {
            "full_name": "Алиев Бахром Камалович",
            "specialization": "Кардиолог",
            "department": "Кардиологическое отделение",
            "phone": "+998 71 234-56-78",
            "email": "b.aliev@caretrack.uz",
        },
        {
            "full_name": "Каримова Нилуфар Рашидовна",
            "specialization": "Невролог",
            "department": "Неврологическое отделение",
            "phone": "+998 71 234-56-79",
            "email": "n.karimova@caretrack.uz",
        },
        {
            "full_name": "Юсупов Санжар Тошпўлатович",
            "specialization": "Хирург",
            "department": "Хирургическое отделение",
            "phone": "+998 71 234-56-80",
            "email": "s.yusupov@caretrack.uz",
        },
        {
            "full_name": "Рахимова Дилноза Бахтиёровна",
            "specialization": "Эндокринолог",
            "department": "Эндокринологическое отделение",
            "phone": "+998 71 234-56-81",
            "email": "d.rahimova@caretrack.uz",
        },
        {
            "full_name": "Мусаев Отабек Шухратович",
            "specialization": "Пульмонолог",
            "department": "Пульмонологическое отделение",
            "phone": "+998 71 234-56-82",
            "email": "o.musaev@caretrack.uz",
        },
    ]

    doctors = []
    for d in doctors_data:
        doctor = models.Doctor(**d)
        db.add(doctor)
        doctors.append(doctor)
    db.flush()

    # ─── Пациенты ─────────────────────────────────────────────────────────────
    patients_data = [
        # Пациенты Алиева (кардиолог)
        {"full_name": "Иванов Пётр Алексеевич", "birth_date": date(1968, 3, 14), "gender": "male",
         "phone": "+998 90 123-45-67", "email": "p.ivanov@mail.ru", "blood_type": "A+",
         "address": "г. Ташкент, ул. Амира Темура, 15", "doctor_id": 1},
        {"full_name": "Акбарова Малика Умаровна", "birth_date": date(1975, 8, 22), "gender": "female",
         "phone": "+998 90 234-56-78", "email": "m.akbarova@mail.ru", "blood_type": "O-",
         "address": "г. Ташкент, ул. Навои, 88", "doctor_id": 1},
        {"full_name": "Ким Андрей Сергеевич", "birth_date": date(1982, 11, 5), "gender": "male",
         "phone": "+998 91 345-67-89", "blood_type": "B+",
         "address": "г. Ташкент, ул. Мирзо Улугбека, 42", "doctor_id": 1},
        # Пациенты Каримовой (невролог)
        {"full_name": "Садыкова Зарнигор Хасановна", "birth_date": date(1990, 5, 17), "gender": "female",
         "phone": "+998 93 456-78-90", "email": "z.sadykova@gmail.com", "blood_type": "AB+",
         "address": "г. Ташкент, Яккасарайский район, 7", "doctor_id": 2},
        {"full_name": "Назаров Фирдавс Тулкинович", "birth_date": date(1959, 1, 30), "gender": "male",
         "phone": "+998 94 567-89-01", "blood_type": "A-",
         "address": "г. Самарканд, ул. Регистан, 3", "doctor_id": 2},
        {"full_name": "Холматова Гулнора Эркиновна", "birth_date": date(2001, 7, 8), "gender": "female",
         "phone": "+998 97 678-90-12", "email": "g.holmatova@mail.ru", "blood_type": "O+",
         "address": "г. Наманган, ул. Истиклол, 21", "doctor_id": 2},
        # Пациенты Юсупова (хирург)
        {"full_name": "Маматов Дониёр Акбарович", "birth_date": date(1978, 9, 25), "gender": "male",
         "phone": "+998 91 789-01-23", "blood_type": "B-",
         "address": "г. Ташкент, ул. Шота Руставели, 55", "doctor_id": 3},
        {"full_name": "Раупова Шахло Бахромовна", "birth_date": date(1993, 4, 12), "gender": "female",
         "phone": "+998 90 890-12-34", "email": "s.raupova@gmail.com", "blood_type": "A+",
         "address": "г. Ферғона, ул. Мустақиллик, 9", "doctor_id": 3},
        {"full_name": "Турсунов Беҳзод Нематович", "birth_date": date(1965, 12, 3), "gender": "male",
         "phone": "+998 93 901-23-45", "blood_type": "AB-",
         "address": "г. Ташкент, Чиланзар, 14а", "doctor_id": 3},
        # Пациенты Рахимовой (эндокринолог)
        {"full_name": "Абдуллаева Феруза Самиевна", "birth_date": date(1985, 6, 19), "gender": "female",
         "phone": "+998 94 012-34-56", "email": "f.abdullaeva@mail.ru", "blood_type": "O+",
         "address": "г. Ташкент, ул. Буюк Ипак Йўли, 67", "doctor_id": 4},
        {"full_name": "Хасанов Улугбек Камолович", "birth_date": date(1971, 2, 28), "gender": "male",
         "phone": "+998 97 123-45-67", "blood_type": "B+",
         "address": "г. Ташкент, Мирабад, 32", "doctor_id": 4},
        {"full_name": "Тошматова Нозима Зафаровна", "birth_date": date(2003, 10, 14), "gender": "female",
         "phone": "+998 90 234-56-78", "email": "n.toshmatova@gmail.com", "blood_type": "A-",
         "address": "г. Бухара, ул. Хайём, 18", "doctor_id": 4},
        # Пациенты Мусаева (пульмонолог)
        {"full_name": "Азимов Жасур Ботирович", "birth_date": date(1955, 8, 7), "gender": "male",
         "phone": "+998 91 345-67-89", "blood_type": "O-",
         "address": "г. Ташкент, Учтепа, 5б", "doctor_id": 5},
        {"full_name": "Мирзаева Озода Ҳамидовна", "birth_date": date(1988, 3, 22), "gender": "female",
         "phone": "+998 93 456-78-90", "email": "o.mirzaeva@mail.ru", "blood_type": "AB+",
         "address": "г. Андижан, ул. Мустакиллик, 44", "doctor_id": 5},
        {"full_name": "Эргашев Санжар Равшанович", "birth_date": date(1996, 5, 31), "gender": "male",
         "phone": "+998 94 567-89-01", "blood_type": "A+",
         "address": "г. Ташкент, ул. Паркент, 77", "doctor_id": 5},
    ]

    patients = []
    for p in patients_data:
        patient = models.Patient(**p)
        db.add(patient)
        patients.append(patient)
    db.flush()

    # ─── Диагнозы ─────────────────────────────────────────────────────────────
    diagnoses_data = [
        # Пациент 1 — Иванов (кардиология)
        {"icd_code": "I10", "description": "Эссенциальная (первичная) гипертензия", "severity": "moderate",
         "patient_id": 1, "diagnosed_at": date(2024, 1, 15),
         "notes": "Артериальное давление 160/100. Назначен лизиноприл 10мг."},
        {"icd_code": "I25.1", "description": "Атеросклеротическая болезнь сердца", "severity": "severe",
         "patient_id": 1, "diagnosed_at": date(2024, 3, 20),
         "notes": "Коронарная ангиография подтвердила стеноз 70%."},
        # Пациент 2 — Акбарова
        {"icd_code": "I48", "description": "Фибрилляция и трепетание предсердий", "severity": "severe",
         "patient_id": 2, "diagnosed_at": date(2024, 2, 10),
         "notes": "Пароксизмальная форма. ЭКГ подтверждено."},
        # Пациент 3 — Ким
        {"icd_code": "I20.0", "description": "Нестабильная стенокардия", "severity": "critical",
         "patient_id": 3, "diagnosed_at": date(2024, 4, 5),
         "notes": "Госпитализация в срочном порядке. Нитраты в/в."},
        # Пациент 4 — Садыкова (неврология)
        {"icd_code": "G43.0", "description": "Мигрень без ауры", "severity": "mild",
         "patient_id": 4, "diagnosed_at": date(2024, 1, 8),
         "notes": "Приступы 2-3 раза в месяц. Назначен суматриптан."},
        {"icd_code": "G47.0", "description": "Расстройства засыпания и поддержания сна (инсомния)", "severity": "mild",
         "patient_id": 4, "diagnosed_at": date(2024, 2, 14),
         "notes": "Хроническая инсомния. Рекомендована гигиена сна."},
        # Пациент 5 — Назаров
        {"icd_code": "G35", "description": "Рассеянный склероз", "severity": "severe",
         "patient_id": 5, "diagnosed_at": date(2023, 11, 3),
         "notes": "МРТ выявило множественные очаги демиелинизации."},
        # Пациент 6 — Холматова
        {"icd_code": "G40.3", "description": "Генерализованная идиопатическая эпилепсия", "severity": "moderate",
         "patient_id": 6, "diagnosed_at": date(2024, 3, 17),
         "notes": "Генерализованные тонико-клонические приступы. ЭЭГ подтверждено."},
        # Пациент 7 — Маматов (хирург)
        {"icd_code": "K40.9", "description": "Паховая грыжа без непроходимости", "severity": "moderate",
         "patient_id": 7, "diagnosed_at": date(2024, 4, 22),
         "notes": "Плановая герниопластика. Подготовка к операции."},
        # Пациент 8 — Раупова
        {"icd_code": "K35.8", "description": "Острый аппендицит без перитонита", "severity": "severe",
         "patient_id": 8, "diagnosed_at": date(2024, 5, 1),
         "notes": "Экстренная аппендэктомия выполнена лапароскопически."},
        # Пациент 9 — Турсунов
        {"icd_code": "K80.1", "description": "Желчнокаменная болезнь с другим холециститом", "severity": "moderate",
         "patient_id": 9, "diagnosed_at": date(2024, 1, 30),
         "notes": "УЗИ подтвердило конкременты. Плановая холецистэктомия."},
        # Пациент 10 — Абдуллаева (эндокринолог)
        {"icd_code": "E11.9", "description": "Сахарный диабет 2 типа без осложнений", "severity": "moderate",
         "patient_id": 10, "diagnosed_at": date(2023, 9, 12),
         "notes": "HbA1c 8.2%. Назначен метформин 1000мг 2р/д."},
        {"icd_code": "E78.5", "description": "Гиперлипидемия неуточнённая", "severity": "mild",
         "patient_id": 10, "diagnosed_at": date(2024, 2, 5),
         "notes": "ЛПНП 4.8 ммоль/л. Назначен аторвастатин."},
        # Пациент 11 — Хасанов
        {"icd_code": "E05.0", "description": "Тиреотоксикоз с диффузным зобом", "severity": "moderate",
         "patient_id": 11, "diagnosed_at": date(2024, 3, 8),
         "notes": "ТТГ снижен до 0.01. УЗИ: диффузный зоб II степени."},
        # Пациент 12 — Тошматова
        {"icd_code": "E03.9", "description": "Гипотиреоз неуточнённый", "severity": "mild",
         "patient_id": 12, "diagnosed_at": date(2024, 4, 14),
         "notes": "ТТГ 8.5 мМЕ/л. Назначен левотироксин 50 мкг."},
        # Пациент 13 — Азимов (пульмонолог)
        {"icd_code": "J44.1", "description": "ХОБЛ с обострением", "severity": "severe",
         "patient_id": 13, "diagnosed_at": date(2023, 10, 5),
         "notes": "ОФВ1 45%. Длительная кислородотерапия."},
        {"icd_code": "J18.9", "description": "Пневмония неуточнённая", "severity": "critical",
         "patient_id": 13, "diagnosed_at": date(2024, 5, 20),
         "notes": "Двусторонняя пневмония. Госпитализация. Антибиотики в/в."},
        # Пациент 14 — Мирзаева
        {"icd_code": "J45.1", "description": "Бронхиальная астма, среднетяжёлая персистирующая", "severity": "moderate",
         "patient_id": 14, "diagnosed_at": date(2024, 1, 25),
         "notes": "Ночные симптомы 3-4 р/нед. Флутиказон + сальметерол."},
        # Пациент 15 — Эргашев
        {"icd_code": "J06.9", "description": "Острая инфекция верхних дыхательных путей", "severity": "mild",
         "patient_id": 15, "diagnosed_at": date(2024, 5, 28),
         "notes": "ОРВИ. Симптоматическое лечение."},
        {"icd_code": "J32.0", "description": "Хронический максиллярный синусит", "severity": "mild",
         "patient_id": 15, "diagnosed_at": date(2024, 3, 10),
         "notes": "КТ пазух: утолщение слизистой верхнечелюстных пазух."},
    ]

    for d in diagnoses_data:
        diagnosis = models.IllnessDiagnosis(**d)
        db.add(diagnosis)

    db.commit()
    db.close()
    print(f"✅ Заполнено: 5 врачей, 15 пациентов, {len(diagnoses_data)} диагнозов.")


if __name__ == "__main__":
    seed()
