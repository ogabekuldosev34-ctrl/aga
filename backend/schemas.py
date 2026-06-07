from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import date, datetime
from enum import Enum


class GenderEnum(str, Enum):
    male = "male"
    female = "female"


class SeverityEnum(str, Enum):
    mild = "mild"
    moderate = "moderate"
    severe = "severe"
    critical = "critical"


# ─── Doctor Schemas ───────────────────────────────────────────────────────────

class DoctorBase(BaseModel):
    full_name: str
    specialization: str
    department: str
    phone: Optional[str] = None
    email: Optional[str] = None


class DoctorCreate(DoctorBase):
    pass


class DoctorUpdate(BaseModel):
    full_name: Optional[str] = None
    specialization: Optional[str] = None
    department: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None


class DoctorResponse(DoctorBase):
    id: int
    created_at: Optional[datetime] = None
    patient_count: Optional[int] = 0

    class Config:
        from_attributes = True


# ─── Patient Schemas ──────────────────────────────────────────────────────────

class PatientBase(BaseModel):
    full_name: str
    birth_date: Optional[date] = None
    gender: Optional[GenderEnum] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    blood_type: Optional[str] = None
    doctor_id: int


class PatientCreate(PatientBase):
    pass


class PatientUpdate(BaseModel):
    full_name: Optional[str] = None
    birth_date: Optional[date] = None
    gender: Optional[GenderEnum] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    blood_type: Optional[str] = None
    doctor_id: Optional[int] = None


class PatientResponse(PatientBase):
    id: int
    created_at: Optional[datetime] = None
    doctor_name: Optional[str] = None

    class Config:
        from_attributes = True


# ─── IllnessDiagnosis Schemas ─────────────────────────────────────────────────

class DiagnosisBase(BaseModel):
    icd_code: str
    description: str
    severity: SeverityEnum = SeverityEnum.mild
    patient_id: int
    diagnosed_at: Optional[date] = None
    notes: Optional[str] = None


class DiagnosisCreate(DiagnosisBase):
    pass


class DiagnosisUpdate(BaseModel):
    icd_code: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[SeverityEnum] = None
    patient_id: Optional[int] = None
    diagnosed_at: Optional[date] = None
    notes: Optional[str] = None


class DiagnosisResponse(DiagnosisBase):
    id: int
    patient_name: Optional[str] = None

    class Config:
        from_attributes = True


# ─── Stats Schema ─────────────────────────────────────────────────────────────

class StatsResponse(BaseModel):
    total_doctors: int
    total_patients: int
    total_diagnoses: int
    severity_breakdown: dict
    specialization_breakdown: dict
