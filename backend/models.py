from sqlalchemy import Column, String, Integer, Float, Boolean, JSON, Text
from .database import Base


class TableModel(Base):
    __tablename__ = "tables"

    id = Column(String, primary_key=True, index=True)
    number = Column(String, unique=True, index=True)
    zone = Column(String)
    seats = Column(Integer, default=4)
    status = Column(String, default="available")  # 'available' | 'occupied' | 'reserved'
    orderId = Column(String, nullable=True)
    elapsedMinutes = Column(Integer, default=0)
    currentGuest = Column(String, nullable=True)


class MenuItemModel(Base):
    __tablename__ = "menu_items"

    id = Column(String, primary_key=True, index=True)
    barcode = Column(String, index=True, nullable=True)
    name = Column(String)
    category = Column(String)
    itemType = Column(String, default="menu")  # 'menu' | 'service'
    price = Column(Float, default=0.0)
    cost = Column(Float, default=0.0)
    prepTime = Column(Integer, default=10)
    dietary = Column(String, default="veg")  # 'veg' | 'non-veg' | 'beverage' | 'service'
    spiceLevel = Column(String, default="Medium")
    description = Column(Text, default="")
    isAvailable = Column(Boolean, default=True)
    ingredients = Column(JSON, default=list)


class StaffModel(Base):
    __tablename__ = "staff"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    role = Column(String)  # 'Chef' | 'Waiter' | 'Captain' | 'Kitchen Helper' | 'Cashier'
    phone = Column(String)
    username = Column(String, unique=True, index=True)
    pin = Column(String)
    monthlySalary = Column(Float, default=15000.0)
    daysPresent = Column(Integer, default=26)
    halfDays = Column(Integer, default=0)
    bonus = Column(Float, default=0.0)
    advanceDeduction = Column(Float, default=0.0)
    salaryPaid = Column(Boolean, default=False)
    lastPaidDate = Column(String, nullable=True)
    isActive = Column(Boolean, default=True)
    createdAt = Column(String)


class OrderModel(Base):
    __tablename__ = "orders"

    id = Column(String, primary_key=True, index=True)
    ticketNumber = Column(String, index=True)
    type = Column(String)  # 'dine-in' | 'takeaway'
    tableNumber = Column(String, nullable=True)
    guestName = Column(String)
    guestPhone = Column(String, nullable=True)
    items = Column(JSON, default=list)
    status = Column(String, default="pending")  # 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served'
    confirmedBy = Column(String, nullable=True)
    staffMessage = Column(String, nullable=True)
    total = Column(Float)
    tax = Column(Float, default=0.0)
    serviceCharge = Column(Float, default=0.0)
    createdAt = Column(String)
    billId = Column(String, nullable=True)


class BillModel(Base):
    __tablename__ = "bills"

    billId = Column(String, primary_key=True, index=True)
    billNumber = Column(String, index=True)
    tableNumber = Column(String, nullable=True)
    guestName = Column(String)
    guestPhone = Column(String, nullable=True)
    orderType = Column(String)
    status = Column(String, default="active")  # 'active' | 'bill_requested' | 'paid' | 'settled'
    subtotal = Column(Float, default=0.0)
    tax = Column(Float, default=0.0)
    serviceCharge = Column(Float, default=0.0)
    discount = Column(Float, default=0.0)
    total = Column(Float, default=0.0)
    items = Column(JSON, default=list)
    payments = Column(JSON, default=list)
    createdAt = Column(String)


class InventoryModel(Base):
    __tablename__ = "inventory"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    category = Column(String)
    currentStock = Column(Float)
    unit = Column(String)
    minThreshold = Column(Float)
    cost = Column(Float)
    supplier = Column(String)


class RestaurantConfigModel(Base):
    __tablename__ = "restaurant_config"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    tagline = Column(String)
    address = Column(String)
    phone = Column(String)
    gstin = Column(String)
    currency = Column(String, default="₹")
    plan = Column(String, default="Hotel Matoshree")
