from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional

from . import models, schemas


# ─── Doctor CRUD ──────────────────────────────────────────────────────────────

def get_doctors(db: Session, skip: int = 0, limit: int = 100):
    doctors = db.query(models.Doctor).offset(skip).limit(limit).all()
    result = []
    for doc in doctors:
        doc_dict = {
            "id": doc.id,
            "full_name": doc.full_name,
            "specialization": doc.specialization,
            "department": doc.department,
            "phone": doc.phone,
            "email": doc.email,
            "created_at": doc.created_at,
            "patient_count": len(doc.patients),
        }
        result.append(doc_dict)
    return result


def get_doctor(db: Session, doctor_id: int):
    return db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()


def create_doctor(db: Session, doctor: schemas.DoctorCreate):
    db_doctor = models.Doctor(**doctor.model_dump())
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor


def update_doctor(db: Session, doctor_id: int, doctor: schemas.DoctorUpdate):
    db_doctor = get_doctor(db, doctor_id)
    if not db_doctor:
        return None
    for field, value in doctor.model_dump(exclude_unset=True).items():
        setattr(db_doctor, field, value)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor


def delete_doctor(db: Session, doctor_id: int):
    db_doctor = get_doctor(db, doctor_id)
    if not db_doctor:
        return False
    db.delete(db_doctor)
    db.commit()
    return True


def get_doctor_patients(db: Session, doctor_id: int):
    return db.query(models.Patient).filter(models.Patient.doctor_id == doctor_id).all()


# ─── Patient CRUD ─────────────────────────────────────────────────────────────

def get_patients(db: Session, skip: int = 0, limit: int = 100):
    patients = db.query(models.Patient).offset(skip).limit(limit).all()
    result = []
    for p in patients:
        p_dict = {
            "id": p.id,
            "full_name": p.full_name,
            "birth_date": p.birth_date,
            "gender": p.gender,
            "phone": p.phone,
            "email": p.email,
            "address": p.address,
            "blood_type": p.blood_type,
            "doctor_id": p.doctor_id,
            "created_at": p.created_at,
            "doctor_name": p.doctor.full_name if p.doctor else None,
        }
        result.append(p_dict)
    return result


def get_patient(db: Session, patient_id: int):
    return db.query(models.Patient).filter(models.Patient.id == patient_id).first()


def create_patient(db: Session, patient: schemas.PatientCreate):
    db_patient = models.Patient(**patient.model_dump())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


def update_patient(db: Session, patient_id: int, patient: schemas.PatientUpdate):
    db_patient = get_patient(db, patient_id)
    if not db_patient:
        return None
    for field, value in patient.model_dump(exclude_unset=True).items():
        setattr(db_patient, field, value)
    db.commit()
    db.refresh(db_patient)
    return db_patient


def delete_patient(db: Session, patient_id: int):
    db_patient = get_patient(db, patient_id)
    if not db_patient:
        return False
    db.delete(db_patient)
    db.commit()
    return True


def get_patient_diagnoses(db: Session, patient_id: int):
    return db.query(models.IllnessDiagnosis).filter(
        models.IllnessDiagnosis.patient_id == patient_id
    ).all()


# ─── Diagnosis CRUD ───────────────────────────────────────────────────────────

def get_diagnoses(db: Session, skip: int = 0, limit: int = 100):
    diagnoses = db.query(models.IllnessDiagnosis).offset(skip).limit(limit).all()
    result = []
    for d in diagnoses:
        d_dict = {
            "id": d.id,
            "icd_code": d.icd_code,
            "description": d.description,
            "severity": d.severity,
            "patient_id": d.patient_id,
            "diagnosed_at": d.diagnosed_at,
            "notes": d.notes,
            "patient_name": d.patient.full_name if d.patient else None,
        }
        result.append(d_dict)
    return result


def get_diagnosis(db: Session, diagnosis_id: int):
    return db.query(models.IllnessDiagnosis).filter(
        models.IllnessDiagnosis.id == diagnosis_id
    ).first()


def create_diagnosis(db: Session, diagnosis: schemas.DiagnosisCreate):
    db_diagnosis = models.IllnessDiagnosis(**diagnosis.model_dump())
    db.add(db_diagnosis)
    db.commit()
    db.refresh(db_diagnosis)
    return db_diagnosis


def update_diagnosis(db: Session, diagnosis_id: int, diagnosis: schemas.DiagnosisUpdate):
    db_diagnosis = get_diagnosis(db, diagnosis_id)
    if not db_diagnosis:
        return None
    for field, value in diagnosis.model_dump(exclude_unset=True).items():
        setattr(db_diagnosis, field, value)
    db.commit()
    db.refresh(db_diagnosis)
    return db_diagnosis


def delete_diagnosis(db: Session, diagnosis_id: int):
    db_diagnosis = get_diagnosis(db, diagnosis_id)
    if not db_diagnosis:
        return False
    db.delete(db_diagnosis)
    db.commit()
    return True


# ─── Stats ────────────────────────────────────────────────────────────────────

def get_stats(db: Session):
    total_doctors = db.query(func.count(models.Doctor.id)).scalar()
    total_patients = db.query(func.count(models.Patient.id)).scalar()
    total_diagnoses = db.query(func.count(models.IllnessDiagnosis.id)).scalar()

    severity_rows = db.query(
        models.IllnessDiagnosis.severity,
        func.count(models.IllnessDiagnosis.id)
    ).group_by(models.IllnessDiagnosis.severity).all()
    severity_breakdown = {(row[0].value if hasattr(row[0], 'value') else str(row[0])): row[1] for row in severity_rows}

    spec_rows = db.query(
        models.Doctor.specialization,
        func.count(models.Doctor.id)
    ).group_by(models.Doctor.specialization).all()
    specialization_breakdown = {row[0]: row[1] for row in spec_rows}

    return {
        "total_doctors": total_doctors,
        "total_patients": total_patients,
        "total_diagnoses": total_diagnoses,
        "severity_breakdown": severity_breakdown,
        "specialization_breakdown": specialization_breakdown,
    }
