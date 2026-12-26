from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid

from ..database import get_db
from ..models import TableModel
from ..schemas import TableCreate, TableStatusUpdate, TableReservationRequest

router = APIRouter(prefix="/tables", tags=["Tables & QR Management"])


@router.get("")
def get_tables(db: Session = Depends(get_db)):
    return db.query(TableModel).all()


@router.post("")
def create_table(payload: TableCreate, db: Session = Depends(get_db)):
    num = payload.number.strip().upper()
    existing = db.query(TableModel).filter(TableModel.number == num).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Table {num} already exists")

    tbl = TableModel(
        id=f"t_{uuid.uuid4().hex[:6]}",
        number=num,
        zone=payload.zone.strip(),
        seats=int(payload.seats),
        status="available",
        orderId=None,
        elapsedMinutes=0,
        currentGuest=None
    )
    db.add(tbl)
    db.commit()
    db.refresh(tbl)
    return tbl


@router.delete("/{table_id}")
def delete_table(table_id: str, db: Session = Depends(get_db)):
    tbl = db.query(TableModel).filter(TableModel.id == table_id).first()
    if not tbl:
        raise HTTPException(status_code=404, detail="Table not found")
    db.delete(tbl)
    db.commit()
    return {"ok": True, "id": table_id}


@router.patch("/{table_id}")
def update_table(table_id: str, payload: TableStatusUpdate, db: Session = Depends(get_db)):
    table = db.query(TableModel).filter(TableModel.id == table_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    table.status = payload.status
    if payload.orderId is not None:
        table.orderId = payload.orderId
    if payload.elapsedMinutes is not None:
        table.elapsedMinutes = payload.elapsedMinutes
    if payload.currentGuest is not None:
        table.currentGuest = payload.currentGuest
    if payload.status == "available":
        table.orderId = None
        table.elapsedMinutes = 0
        table.currentGuest = None

    db.commit()
    db.refresh(table)
    return table


@router.post("/reserve")
def reserve_table(payload: TableReservationRequest, db: Session = Depends(get_db)):
    tables = db.query(TableModel).filter(
        TableModel.status == "available",
        TableModel.seats >= payload.partySize
    ).all()

    if not tables:
        raise HTTPException(status_code=400, detail="No available tables found for this party size")

    target_table = tables[0]
    target_table.status = "reserved"
    target_table.currentGuest = f"{payload.guestName} ({payload.time} • {payload.partySize} guests)"

    db.commit()
    db.refresh(target_table)
    return {
        "message": f"Table {target_table.number} reserved for {payload.guestName}",
        "table": target_table
    }
