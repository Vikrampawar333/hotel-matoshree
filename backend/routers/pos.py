from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
import uuid

from ..database import get_db
from ..models import TableModel, MenuItemModel, OrderModel, BillModel
from ..schemas import OrderCreate

router = APIRouter(prefix="/pos", tags=["Restaurant POS & Orders"])


@router.get("/menu")
def get_menu_items(db: Session = Depends(get_db)):
    return db.query(MenuItemModel).all()


@router.get("/orders")
def get_orders(db: Session = Depends(get_db)):
    return db.query(OrderModel).order_by(OrderModel.createdAt.desc()).all()


@router.post("/orders")
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    order_id = f"ord_{uuid.uuid4().hex[:6]}"
    ticket_no = f"#KOT-{str(uuid.uuid4().int)[:4]}"
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    items_list = [item.model_dump() for item in payload.items]
    order_subtotal = round(sum(i["price"] * i["qty"] for i in items_list), 2)
    order_tax = round(order_subtotal * 0.05, 2)
    order_service = round(order_subtotal * 0.05, 2) if payload.type == "dine-in" else 0.0
    order_total = round(order_subtotal + order_tax + order_service, 2)

    # 1. Find or Create active Bill for this Table
    bill_id = payload.billId
    if not bill_id and payload.tableNumber:
        existing_bill = db.query(BillModel).filter(
            BillModel.tableNumber == payload.tableNumber,
            BillModel.status.in_(["active", "bill_requested"])
        ).first()
        if existing_bill:
            bill_id = existing_bill.billId

    if not bill_id:
        bill_id = f"bill_{uuid.uuid4().hex[:6]}"
        bill_no = f"MAT-{datetime.now().strftime('%Y')}-{str(uuid.uuid4().int)[:4]}"

        bill_items = [
            {
                "id": f"tx_{uuid.uuid4().hex[:6]}",
                "description": f"{i['name']} x{i['qty']}",
                "qty": i["qty"],
                "rate": i["price"],
                "amount": round(i["price"] * i["qty"], 2)
            }
            for i in items_list
        ]

        new_bill = BillModel(
            billId=bill_id,
            billNumber=bill_no,
            tableNumber=payload.tableNumber,
            guestName=payload.guestName,
            guestPhone=payload.guestPhone,
            orderType=payload.type,
            status="active",
            subtotal=order_subtotal,
            tax=order_tax,
            serviceCharge=order_service,
            discount=0.0,
            total=order_total,
            items=bill_items,
            payments=[],
            createdAt=now_str
        )
        db.add(new_bill)
    else:
        bill = db.query(BillModel).filter(BillModel.billId == bill_id).first()
        if bill:
            new_bill_items = [
                {
                    "id": f"tx_{uuid.uuid4().hex[:6]}",
                    "description": f"{i['name']} x{i['qty']}",
                    "qty": i["qty"],
                    "rate": i["price"],
                    "amount": round(i["price"] * i["qty"], 2)
                }
                for i in items_list
            ]
            bill.items = (bill.items or []) + new_bill_items
            subtotal = round(sum(item["amount"] for item in bill.items), 2)
            bill.subtotal = subtotal
            bill.tax = round(subtotal * 0.05, 2)
            bill.serviceCharge = round(subtotal * 0.05, 2) if bill.orderType == "dine-in" else 0.0
            bill.total = max(0.0, round(bill.subtotal + bill.tax + bill.serviceCharge - (bill.discount or 0.0), 2))
            bill.status = "active"
            if payload.guestName and not payload.guestName.startswith("Table "):
                bill.guestName = payload.guestName

    # 2. Create Kitchen KDS Order
    new_order = OrderModel(
        id=order_id,
        ticketNumber=ticket_no,
        type=payload.type,
        tableNumber=payload.tableNumber,
        guestName=payload.guestName,
        guestPhone=payload.guestPhone,
        items=items_list,
        status="pending",
        total=order_total,
        tax=order_tax,
        serviceCharge=order_service,
        createdAt=now_str,
        billId=bill_id
    )
    db.add(new_order)

    # 3. Mark Table as Occupied
    if payload.type == "dine-in" and payload.tableNumber:
        table = db.query(TableModel).filter(TableModel.number == payload.tableNumber).first()
        if table:
            table.status = "occupied"
            table.orderId = order_id
            table.elapsedMinutes = max(1, table.elapsedMinutes or 1)
            table.currentGuest = payload.guestName

    db.commit()
    db.refresh(new_order)
    return new_order
