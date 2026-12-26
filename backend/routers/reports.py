from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from collections import defaultdict

from ..database import get_db
from ..models import OrderModel, BillModel, StaffModel, TableModel, MenuItemModel
from .staff import calc_net_salary

router = APIRouter(prefix="/reports", tags=["Admin Reports & Analytics"])


@router.get("/summary")
def get_admin_reports(db: Session = Depends(get_db)):
    orders = db.query(OrderModel).all()
    bills = db.query(BillModel).all()
    staff_rows = db.query(StaffModel).all()
    tables = db.query(TableModel).all()
    menu_items = db.query(MenuItemModel).all()

    total_revenue = round(sum(b.total or 0.0 for b in bills), 2)
    collected_revenue = round(
        sum(sum(p.get("amount", 0.0) for p in (b.payments or [])) for b in bills), 2
    )
    pending_revenue = round(max(0.0, total_revenue - collected_revenue), 2)

    settled_bills = len([b for b in bills if b.status in ("paid", "settled")])
    active_bills = len([b for b in bills if b.status in ("active", "bill_requested")])

    # Payment method breakdown
    payment_modes = defaultdict(float)
    for b in bills:
        for p in (b.payments or []):
            mode = p.get("method", "Other")
            payment_modes[mode] += float(p.get("amount", 0.0))

    # Top selling dishes / services
    dish_stats = defaultdict(lambda: {"name": "", "qty": 0, "revenue": 0.0})
    for o in orders:
        for it in (o.items or []):
            name = it.get("name", "Item")
            qty = int(it.get("qty", 1))
            price = float(it.get("price", 0.0))
            dish_stats[name]["name"] = name
            dish_stats[name]["qty"] += qty
            dish_stats[name]["revenue"] = round(dish_stats[name]["revenue"] + qty * price, 2)

    top_dishes = sorted(dish_stats.values(), key=lambda x: x["qty"], reverse=True)[:10]

    # Table-wise revenue
    table_rev = defaultdict(lambda: {"table": "", "orders": 0, "revenue": 0.0})
    for b in bills:
        tbl = b.tableNumber or "Parcel"
        table_rev[tbl]["table"] = tbl
        table_rev[tbl]["orders"] += 1
        table_rev[tbl]["revenue"] = round(table_rev[tbl]["revenue"] + (b.total or 0.0), 2)

    table_breakdown = sorted(table_rev.values(), key=lambda x: x["revenue"], reverse=True)

    # Order status counts
    order_status_counts = defaultdict(int)
    for o in orders:
        order_status_counts[o.status] += 1

    # Staff payroll summary
    total_monthly_salary = round(sum(s.monthlySalary or 0.0 for s in staff_rows if s.isActive), 2)
    total_net_payable = round(sum(calc_net_salary(s) for s in staff_rows if s.isActive), 2)
    paid_staff_count = len([s for s in staff_rows if s.salaryPaid])

    return {
        "revenue": {
            "totalBilled": total_revenue,
            "collected": collected_revenue,
            "pending": pending_revenue,
            "totalBills": len(bills),
            "settledBills": settled_bills,
            "activeBills": active_bills,
            "avgBillValue": round(total_revenue / len(bills), 2) if bills else 0.0,
        },
        "orders": {
            "totalOrders": len(orders),
            "byStatus": dict(order_status_counts),
        },
        "paymentModes": [{"method": k, "amount": round(v, 2)} for k, v in payment_modes.items()],
        "topDishes": top_dishes,
        "tableBreakdown": table_breakdown,
        "staffSummary": {
            "totalStaff": len(staff_rows),
            "activeStaff": len([s for s in staff_rows if s.isActive]),
            "totalMonthlySalary": total_monthly_salary,
            "totalNetPayable": total_net_payable,
            "paidCount": paid_staff_count,
        },
        "hotelSummary": {
            "totalTables": len(tables),
            "totalMenuItems": len([m for m in menu_items if m.itemType != "service"]),
            "totalServices": len([m for m in menu_items if m.itemType == "service"]),
        }
    }
