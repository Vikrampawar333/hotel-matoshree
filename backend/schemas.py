from pydantic import BaseModel
from typing import Optional, List


class TableCreate(BaseModel):
    number: str
    zone: str = "Main Dining Hall"
    seats: int = 4


class TableStatusUpdate(BaseModel):
    status: str
    orderId: Optional[str] = None
    elapsedMinutes: Optional[int] = 0
    currentGuest: Optional[str] = None


class MenuItemCreate(BaseModel):
    name: str
    category: str
    itemType: str = "menu"  # 'menu' | 'service'
    price: float
    prepTime: int = 10
    dietary: str = "veg"
    spiceLevel: str = "Medium"
    description: str = ""
    isAvailable: bool = True


class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    itemType: Optional[str] = None
    price: Optional[float] = None
    prepTime: Optional[int] = None
    dietary: Optional[str] = None
    spiceLevel: Optional[str] = None
    description: Optional[str] = None
    isAvailable: Optional[bool] = None


class StaffCreate(BaseModel):
    name: str
    role: str = "Waiter"
    phone: str
    username: str
    pin: str
    monthlySalary: float = 15000.0


class StaffUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    phone: Optional[str] = None
    pin: Optional[str] = None
    monthlySalary: Optional[float] = None
    daysPresent: Optional[int] = None
    halfDays: Optional[int] = None
    bonus: Optional[float] = None
    advanceDeduction: Optional[float] = None
    salaryPaid: Optional[bool] = None
    isActive: Optional[bool] = None


class LoginRequest(BaseModel):
    username: str
    pin: str


class OrderItem(BaseModel):
    id: str
    name: str
    qty: int
    price: float
    specialInstructions: Optional[str] = ""


class OrderCreate(BaseModel):
    type: str
    tableNumber: Optional[str] = None
    guestName: str
    guestPhone: Optional[str] = None
    items: List[OrderItem]
    total: float
    tax: Optional[float] = 0.0
    serviceCharge: Optional[float] = 0.0
    billId: Optional[str] = None


class OrderStatusUpdate(BaseModel):
    status: str  # 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served'
    confirmedBy: Optional[str] = None
    staffMessage: Optional[str] = None


class BillPayment(BaseModel):
    method: str
    amount: float


class BillDiscount(BaseModel):
    discountAmount: float
    reason: Optional[str] = "Discount"


class TableReservationRequest(BaseModel):
    guestName: str
    guestPhone: str
    partySize: int
    time: str
    zone: Optional[str] = "Main Dining Hall"
    specialRequests: Optional[str] = ""
