from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import uuid

from ..database import get_db
from ..models import BillModel, TableModel, OrderModel
from ..schemas import BillPayment, BillDiscount

router = APIRouter(prefix="/bills", tags=["Hotel Billing & Payments"])


@router.get("")
def get_all_bills(db: Session = Depends(get_db)):
    bills = db.query(BillModel).order_by(BillModel.createdAt.desc()).all()
    return {b.billId: b for b in bills}


@router.get("/list")
def list_bills(db: Session = Depends(get_db)):
    return db.query(BillModel).order_by(BillModel.createdAt.desc()).all()


@router.get("/{bill_id}")
def get_bill(bill_id: str, db: Session = Depends(get_db)):
    bill = db.query(BillModel).filter(BillModel.billId == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    return bill


@router.post("/{bill_id}/request-bill")
def request_final_bill(bill_id: str, db: Session = Depends(get_db)):
    bill = db.query(BillModel).filter(BillModel.billId == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    if bill.status == "active":
        bill.status = "bill_requested"
        db.commit()
        db.refresh(bill)
    return bill


@router.post("/{bill_id}/customer-pay")
def customer_pay_bill(bill_id: str, payload: BillPayment, db: Session = Depends(get_db)):
    bill = db.query(BillModel).filter(BillModel.billId == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")

    new_payment = {
        "id": f"pay_{uuid.uuid4().hex[:6]}",
        "date": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "method": payload.method,
        "amount": float(payload.amount),
        "paidBy": "Customer"
    }
    bill.payments = (bill.payments or []) + [new_payment]
    paid_so_far = sum(p["amount"] for p in bill.payments)

    if paid_so_far >= bill.total:
        bill.status = "settled"
        # Mark any orders linked to this bill as served & free the table
        linked_orders = db.query(OrderModel).filter(OrderModel.billId == bill.billId).all()
        for o in linked_orders:
            o.status = "served"
        if bill.tableNumber:
            table = db.query(TableModel).filter(TableModel.number == bill.tableNumber).first()
            if table:
                table.status = "available"
                table.orderId = None
                table.elapsedMinutes = 0
                table.currentGuest = None

    db.commit()
    db.refresh(bill)
    return bill


@router.post("/{bill_id}/payment")
def record_payment(bill_id: str, payload: BillPayment, db: Session = Depends(get_db)):
    bill = db.query(BillModel).filter(BillModel.billId == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")

    new_payment = {
        "id": f"pay_{uuid.uuid4().hex[:6]}",
        "date": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "method": payload.method,
        "amount": float(payload.amount),
        "paidBy": "Counter/Staff"
    }
    bill.payments = (bill.payments or []) + [new_payment]

    paid_so_far = sum(p["amount"] for p in bill.payments)
    if paid_so_far >= bill.total:
        bill.status = "paid"

    db.commit()
    db.refresh(bill)
    return bill


@router.post("/{bill_id}/discount")
def apply_discount(bill_id: str, payload: BillDiscount, db: Session = Depends(get_db)):
    bill = db.query(BillModel).filter(BillModel.billId == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")

    bill.discount = float(payload.discountAmount)
    bill.total = max(0.0, round(bill.subtotal + bill.tax + bill.serviceCharge - bill.discount, 2))

    db.commit()
    db.refresh(bill)
    return bill


@router.post("/{bill_id}/settle")
def settle_bill_and_free_table(bill_id: str, db: Session = Depends(get_db)):
    bill = db.query(BillModel).filter(BillModel.billId == bill_id).first()
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")

    bill.status = "settled"

    linked_orders = db.query(OrderModel).filter(OrderModel.billId == bill.billId).all()
    for o in linked_orders:
        o.status = "served"

    if bill.tableNumber:
        table = db.query(TableModel).filter(TableModel.number == bill.tableNumber).first()
        if table:
            table.status = "available"
            table.orderId = None
            table.elapsedMinutes = 0
            table.currentGuest = None

    db.commit()
    db.refresh(bill)
    return {
        "message": f"Bill {bill.billNumber} settled. Table {bill.tableNumber or 'Parcel'} is now available.",
        "bill": bill
    }
