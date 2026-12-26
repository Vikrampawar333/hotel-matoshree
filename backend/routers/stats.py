from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import TableModel, OrderModel, BillModel, RestaurantConfigModel

router = APIRouter(prefix="/dashboard", tags=["Hotel Stats"])


@router.get("/stats")
def get_restaurant_stats(db: Session = Depends(get_db)):
    tables = db.query(TableModel).all()
    orders = db.query(OrderModel).all()
    bills = db.query(BillModel).all()
    config = db.query(RestaurantConfigModel).first()

    total_tables = len(tables)
    occupied_tables = len([t for t in tables if t.status == "occupied"])
    table_occupancy_rate = round((occupied_tables / total_tables * 100)) if total_tables > 0 else 0
    pending_kds = len([o for o in orders if o.status != "served"])

    total_sales = sum(b.total for b in bills)
    avg_ticket_size = round(total_sales / len(bills), 2) if bills else 0.0

    return {
        "restaurantName": config.name if config else "Hotel Matoshree",
        "totalTables": total_tables,
        "occupiedTables": occupied_tables,
        "tableOccupancyRate": table_occupancy_rate,
        "pendingKdsOrders": pending_kds,
        "totalSales": round(total_sales, 2),
        "avgTicketSize": avg_ticket_size,
        "currency": "₹"
    }
