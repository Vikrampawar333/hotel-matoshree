from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import OrderModel
from ..schemas import OrderStatusUpdate

router = APIRouter(prefix="/kds", tags=["Staff Order Workflow"])


@router.get("/orders")
def get_kds_orders(db: Session = Depends(get_db)):
    return db.query(OrderModel).filter(
        OrderModel.status.in_(["pending", "confirmed", "preparing", "ready"])
    ).all()


@router.patch("/orders/{order_id}/status")
def update_kds_status(order_id: str, payload: OrderStatusUpdate, db: Session = Depends(get_db)):
    order = db.query(OrderModel).filter(OrderModel.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    order.status = payload.status
    if payload.confirmedBy:
        order.confirmedBy = payload.confirmedBy
    if payload.staffMessage is not None:
        order.staffMessage = payload.staffMessage
    elif payload.status in ("confirmed", "preparing") and not order.staffMessage:
        order.staffMessage = "Order confirmed! Your order will arrive shortly, please wait a moment."

    db.commit()
    db.refresh(order)
    return order
