from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from .. import crud, schemas

router = APIRouter(prefix="/api/diagnoses", tags=["Diagnoses"])


@router.get("/", response_model=List[schemas.DiagnosisResponse])
def list_diagnoses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_diagnoses(db, skip=skip, limit=limit)


@router.post("/", response_model=schemas.DiagnosisResponse, status_code=201)
def create_diagnosis(diagnosis: schemas.DiagnosisCreate, db: Session = Depends(get_db)):
    return crud.create_diagnosis(db, diagnosis)


@router.get("/{diagnosis_id}", response_model=schemas.DiagnosisResponse)
def get_diagnosis(diagnosis_id: int, db: Session = Depends(get_db)):
    db_diagnosis = crud.get_diagnosis(db, diagnosis_id)
    if not db_diagnosis:
        raise HTTPException(status_code=404, detail="Диагноз не найден")
    return db_diagnosis


@router.put("/{diagnosis_id}", response_model=schemas.DiagnosisResponse)
def update_diagnosis(diagnosis_id: int, diagnosis: schemas.DiagnosisUpdate, db: Session = Depends(get_db)):
    updated = crud.update_diagnosis(db, diagnosis_id, diagnosis)
    if not updated:
        raise HTTPException(status_code=404, detail="Диагноз не найден")
    return updated


@router.delete("/{diagnosis_id}")
def delete_diagnosis(diagnosis_id: int, db: Session = Depends(get_db)):
    success = crud.delete_diagnosis(db, diagnosis_id)
    if not success:
        raise HTTPException(status_code=404, detail="Диагноз не найден")
    return {"message": "Диагноз удалён"}
