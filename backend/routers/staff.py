from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import os
import uuid

from ..database import get_db
from ..models import StaffModel
from ..schemas import StaffCreate, StaffUpdate, LoginRequest

router = APIRouter(tags=["Auth & Staff Management"])


def calc_net_salary(s: StaffModel) -> float:
    daily = (s.monthlySalary or 0.0) / 30.0
    earned = daily * ((s.daysPresent or 0) + 0.5 * (s.halfDays or 0))
    net = earned + (s.bonus or 0.0) - (s.advanceDeduction or 0.0)
    return round(max(0.0, net), 2)


def serialize_staff(s: StaffModel) -> dict:
    return {
        "id": s.id,
        "name": s.name,
        "role": s.role,
        "phone": s.phone,
        "username": s.username,
        "pin": s.pin,
        "monthlySalary": s.monthlySalary,
        "daysPresent": s.daysPresent,
        "halfDays": s.halfDays,
        "bonus": s.bonus,
        "advanceDeduction": s.advanceDeduction,
        "netSalary": calc_net_salary(s),
        "salaryPaid": s.salaryPaid,
        "lastPaidDate": s.lastPaidDate,
        "isActive": s.isActive,
        "createdAt": s.createdAt,
    }


@router.post("/auth/admin-login")
def admin_login(payload: LoginRequest):
    admin_pass = os.environ.get("ADMIN_PASSWORD", "matoshree123")
    if payload.username.strip().lower() == "admin" and payload.pin.strip() == admin_pass:
        return {"ok": True, "role": "admin", "name": "Admin (Hotel Matoshree)"}
    raise HTTPException(status_code=401, detail="Invalid Admin ID or Password")


@router.post("/auth/staff-login")
def staff_login(payload: LoginRequest, db: Session = Depends(get_db)):
    ident = payload.username.strip().lower()
    staff = db.query(StaffModel).filter(
        (StaffModel.username == ident) | (StaffModel.phone == payload.username.strip())
    ).first()
    if not staff or staff.pin != payload.pin.strip():
        raise HTTPException(status_code=401, detail="Invalid Staff Username/Phone or PIN")
    if not staff.isActive:
        raise HTTPException(status_code=403, detail="Staff account is inactive. Contact Admin.")
    return {"ok": True, "role": "staff", "staff": serialize_staff(staff)}


@router.get("/staff")
def get_all_staff(db: Session = Depends(get_db)):
    rows = db.query(StaffModel).order_by(StaffModel.createdAt.desc()).all()
    return [serialize_staff(r) for r in rows]


@router.post("/staff")
def create_staff(payload: StaffCreate, db: Session = Depends(get_db)):
    uname = payload.username.strip().lower()
    existing = db.query(StaffModel).filter(StaffModel.username == uname).first()
    if existing:
        raise HTTPException(status_code=400, detail="Staff username already exists")

    row = StaffModel(
        id=f"stf_{uuid.uuid4().hex[:6]}",
        name=payload.name.strip(),
        role=payload.role,
        phone=payload.phone.strip(),
        username=uname,
        pin=payload.pin.strip(),
        monthlySalary=float(payload.monthlySalary),
        daysPresent=30,
        halfDays=0,
        bonus=0.0,
        advanceDeduction=0.0,
        salaryPaid=False,
        isActive=True,
        createdAt=datetime.now().strftime("%Y-%m-%d")
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return serialize_staff(row)


@router.patch("/staff/{staff_id}")
def update_staff(staff_id: str, payload: StaffUpdate, db: Session = Depends(get_db)):
    row = db.query(StaffModel).filter(StaffModel.id == staff_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Staff not found")

    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(row, field, val)

    db.commit()
    db.refresh(row)
    return serialize_staff(row)


@router.post("/staff/{staff_id}/pay-salary")
def pay_staff_salary(staff_id: str, db: Session = Depends(get_db)):
    row = db.query(StaffModel).filter(StaffModel.id == staff_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Staff not found")

    row.salaryPaid = True
    row.lastPaidDate = datetime.now().strftime("%Y-%m-%d %H:%M")
    db.commit()
    db.refresh(row)
    return serialize_staff(row)


@router.delete("/staff/{staff_id}")
def delete_staff(staff_id: str, db: Session = Depends(get_db)):
    row = db.query(StaffModel).filter(StaffModel.id == staff_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Staff not found")
    db.delete(row)
    db.commit()
    return {"ok": True, "id": staff_id}
