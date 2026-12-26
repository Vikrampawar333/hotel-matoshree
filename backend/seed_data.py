# Hotel Matoshree — Seed Data (Clean initial tables, menu, services & default staff logins)

SEED_RESTAURANT_CONFIG = {
    "id": "outlet_main",
    "name": "Hotel Matoshree",
    "tagline": "Customer QR Ordering, Staff Mobile & Admin Control",
    "address": "",
    "phone": "",
    "gstin": "",
    "currency": "₹",
    "plan": "Hotel Matoshree"
}

SEED_TABLES = [
    {"id": "t1", "number": "T-01", "zone": "Main Dining Hall", "seats": 4, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
    {"id": "t2", "number": "T-02", "zone": "Main Dining Hall", "seats": 2, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
    {"id": "t3", "number": "T-03", "zone": "Main Dining Hall", "seats": 6, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
    {"id": "t4", "number": "T-04", "zone": "Main Dining Hall", "seats": 4, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
    {"id": "t5", "number": "T-05", "zone": "AC Family Hall", "seats": 4, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
    {"id": "t6", "number": "T-06", "zone": "AC Family Hall", "seats": 4, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
    {"id": "t7", "number": "T-07", "zone": "Garden Section", "seats": 4, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
    {"id": "t8", "number": "T-08", "zone": "Terrace Dining", "seats": 2, "status": "available", "orderId": None, "elapsedMinutes": 0, "currentGuest": None},
]

SEED_STAFF = [
    {
        "id": "stf_1",
        "name": "Ramesh Shinde",
        "role": "Chef",
        "phone": "9822011122",
        "username": "chef",
        "pin": "1234",
        "monthlySalary": 22000.0,
        "daysPresent": 28,
        "halfDays": 0,
        "bonus": 1000.0,
        "advanceDeduction": 0.0,
        "salaryPaid": False,
        "lastPaidDate": None,
        "isActive": True,
        "createdAt": "2026-12-01"
    },
    {
        "id": "stf_2",
        "name": "Suresh Pawar",
        "role": "Waiter",
        "phone": "9822033344",
        "username": "waiter",
        "pin": "1234",
        "monthlySalary": 14000.0,
        "daysPresent": 27,
        "halfDays": 1,
        "bonus": 500.0,
        "advanceDeduction": 1000.0,
        "salaryPaid": False,
        "lastPaidDate": None,
        "isActive": True,
        "createdAt": "2026-12-01"
    }
]

SEED_MENU_ITEMS = [
    {
        "id": "m1", "barcode": "FD-101", "name": "Matoshree Special Misal Pav", "category": "Maharashtrian Specials", "itemType": "menu",
        "price": 180.0, "cost": 48.0, "prepTime": 10, "dietary": "veg", "spiceLevel": "Spicy", "isAvailable": True,
        "description": "Spicy sprouted matki usal topped with crunchy farsan, onion, coriander, and 2 buttered ladi pav.",
        "ingredients": []
    },
    {
        "id": "m2", "barcode": "FD-102", "name": "Kolhapuri Mutton Thali", "category": "Thali & Mains", "itemType": "menu",
        "price": 480.0, "cost": 165.0, "prepTime": 18, "dietary": "non-veg", "spiceLevel": "Spicy", "isAvailable": True,
        "description": "Tambda & Pandhra Rassa, slow-cooked mutton sukka, 2 jowar bhakri, indrayani rice, and solkadhi.",
        "ingredients": []
    },
    {
        "id": "m3", "barcode": "FD-103", "name": "Kothimbir Vadi & Thecha", "category": "Starters", "itemType": "menu",
        "price": 160.0, "cost": 42.0, "prepTime": 8, "dietary": "veg", "spiceLevel": "Medium", "isAvailable": True,
        "description": "Crispy gram-flour & fresh coriander cakes served with roasted green chilli-garlic thecha.",
        "ingredients": []
    },
    {
        "id": "m4", "barcode": "FD-104", "name": "Pithla Bhakri & Jhunka", "category": "Maharashtrian Specials", "itemType": "menu",
        "price": 240.0, "cost": 60.0, "prepTime": 12, "dietary": "veg", "spiceLevel": "Medium", "isAvailable": True,
        "description": "Rustic tempered gram-flour curry with 2 hand-patted jowar bhakris, green thecha, and onion.",
        "ingredients": []
    },
    {
        "id": "m5", "barcode": "FD-105", "name": "Paneer Tikka Masala & Naan", "category": "Thali & Mains", "itemType": "menu",
        "price": 360.0, "cost": 95.0, "prepTime": 14, "dietary": "veg", "spiceLevel": "Medium", "isAvailable": True,
        "description": "Charcoal-grilled paneer in rich tomato-cashew gravy served with 2 butter garlic naans.",
        "ingredients": []
    },
    {
        "id": "m6", "barcode": "FD-106", "name": "Kesar Mango Mastani", "category": "Beverages & Desserts", "itemType": "menu",
        "price": 190.0, "cost": 55.0, "prepTime": 5, "dietary": "beverage", "spiceLevel": "None", "isAvailable": True,
        "description": "Thick Alphonso mango milkshake topped with ice cream, dry fruits & cherry.",
        "ingredients": []
    },
    {
        "id": "m7", "barcode": "FD-107", "name": "Hot Puran Poli with Tup", "category": "Beverages & Desserts", "itemType": "menu",
        "price": 150.0, "cost": 38.0, "prepTime": 8, "dietary": "veg", "spiceLevel": "None", "isAvailable": True,
        "description": "Sweet jaggery-lentil stuffed flatbread drizzled with warm pure desi cow ghee and katachi amti.",
        "ingredients": []
    },
    {
        "id": "m8", "barcode": "FD-108", "name": "Solkadhi (Kokum Cooler)", "category": "Beverages & Desserts", "itemType": "menu",
        "price": 110.0, "cost": 25.0, "prepTime": 3, "dietary": "beverage", "spiceLevel": "Mild", "isAvailable": True,
        "description": "Refreshing Konkan kokum & fresh coconut milk digestive spiced with green chilli and coriander.",
        "ingredients": []
    },
    {
        "id": "m9", "barcode": "FD-109", "name": "Tandoori Chicken & Mint Chutney", "category": "Starters", "itemType": "menu",
        "price": 420.0, "cost": 125.0, "prepTime": 16, "dietary": "non-veg", "spiceLevel": "Spicy", "isAvailable": True,
        "description": "Half chicken marinated in hung curd & Kashmiri chilli, roasted in clay tandoor with lachha onion.",
        "ingredients": []
    },
    {
        "id": "m10", "barcode": "FD-110", "name": "Special Masala Chai & Bun Maska", "category": "Beverages & Desserts", "itemType": "menu",
        "price": 90.0, "cost": 22.0, "prepTime": 4, "dietary": "beverage", "spiceLevel": "None", "isAvailable": True,
        "description": "Slow-brewed cardamom masala chai paired with soft bakery bun slathered in butter.",
        "ingredients": []
    },
    # Hotel Table Services (Admin-managed services)
    {
        "id": "srv_1", "barcode": "SRV-01", "name": "Mineral Water Bottle (1L)", "category": "Table Services", "itemType": "service",
        "price": 25.0, "cost": 10.0, "prepTime": 2, "dietary": "service", "spiceLevel": "None", "isAvailable": True,
        "description": "Chilled sealed drinking water bottle delivered to your table.",
        "ingredients": []
    },
    {
        "id": "srv_2", "barcode": "SRV-02", "name": "Extra Plates / Spoons / Tissue", "category": "Table Services", "itemType": "service",
        "price": 0.0, "cost": 0.0, "prepTime": 2, "dietary": "service", "spiceLevel": "None", "isAvailable": True,
        "description": "Request clean extra plates, bowls, spoons, or tissue napkins at your table.",
        "ingredients": []
    },
    {
        "id": "srv_3", "barcode": "SRV-03", "name": "Call Waiter / Table Cleaning", "category": "Table Services", "itemType": "service",
        "price": 0.0, "cost": 0.0, "prepTime": 2, "dietary": "service", "spiceLevel": "None", "isAvailable": True,
        "description": "Call a staff member to your table for assistance or table cleaning.",
        "ingredients": []
    }
]

SEED_ORDERS = []
SEED_BILLS = []
SEED_INVENTORY = []
