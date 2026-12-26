# RestoOS: Multi-Tenant Restaurant POS, Kitchen Automation & AI Platform (SaaS)

A complete, modern B2B SaaS restaurant management platform built for restaurant owners, cafes, bistros, and cloud kitchens on a recurring monthly subscription model.

## 💼 SaaS Business Model
- **Target Audience:** Restaurant Owners, Cafes, Bars & Lounges, Cloud Kitchens.
- **Pricing Model:** Monthly Recurring SaaS Subscription (e.g. Starter: $29/mo, Pro: $49/mo, Enterprise: $99/mo).
- **Core Value:** Eliminates third-party aggregator commissions, speeds up table turnover by 35%, stops kitchen food wastage with AI demand forecasting, and enables instant QR table ordering.

---

## 🍽️ Core Restaurant Modules

### 1. Restaurant POS & Express Counter
- **Omnichannel Ordering:** Dine-in tables, Takeaway, and Delivery.
- **Barcode & QR Scanner:** Instantly adds dishes by scanning item barcodes (e.g. `FD-101`, `FD-110`).
- **Dynamic Table Tab:** Orders append directly to the table's live running invoice.
- **Payment Modes:** Instant Contactless UPI / QR Scan, Card swipe, Cash, and Split Bill.

### 2. Interactive Dining Floor Plan & Table Monitor
- **4 Dining Zones:** Main Dining Hall, Rooftop Garden, Cocktail Lounge, and Bar Counter.
- **Live Seating Monitor:** Real-time elapsed seating timer to prevent table squatting.
- **Status Indicators:** `Available`, `Occupied`, `Reserved`, and `Billing`.
- **1-Click Table Actions:** Direct Seat & Order or Settle Bill from the floor plan.

### 3. Kitchen Display System (KDS)
- **Live Ticket Board:** Stations for Hot Kitchen, Pizza Oven, Bar, and Bakery.
- **Multi-Stage Tracking:** `Pending` → `Preparing` → `Ready` → `Served`.
- **Cooking Urgency Alerts:** Visual warnings for tickets over 15 minutes.

### 4. Table Invoicing & Daily Settlement
- **Consolidated Table Ledgers:** Subtotal, GST/VAT (8%), Service Fee (10%), and Promotional Discounts.
- **Multi-Tender Payments:** UPI / GooglePay / PhonePe, Card, Cash.
- **Instant Table Clearance:** Settling a bill automatically frees the dining table for the next party.
- **Thermal Receipt Print:** 1-click printable receipt format for thermal bill printers.

### 5. Recipe-Level Culinary Inventory
- **Real-Time Stock Depletion:** Automatically deducts raw ingredients (flour, mozzarella, chicken, tenderloin) whenever kitchen tickets are fired.
- **Safety Threshold Alerts:** Flags ingredients when stock drops below safety limits.
- **1-Click Supplier POs:** Generates purchase orders for suppliers.

### 6. Autonomous AI Restaurant Suite
- **24/7 AI Waiter & WhatsApp Bot:** Takes food orders, answers dietary/allergen inquiries, and books table reservations.
- **Predictive Kitchen Demand Forecaster:** Calculates batch recommendations (pizza dough, pasta portions, steaks) based on reservations to eliminate food waste.
- **Smart Happy Hour & Menu Yield Optimizer:** Dynamic discounts during off-peak hours (4 PM - 7 PM) to drive traffic.

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+ (FastAPI, SQLAlchemy, Uvicorn)
- Node.js v18+ & npm v10+

### 1. Run Python Backend Server (FastAPI)
```bash
python run_backend.py
# Or via npm script:
npm run backend
```
- API Base: [http://localhost:8000](http://localhost:8000)
- Swagger OpenAPI Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Run React Frontend (Vite)
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. (All `/api` endpoints automatically proxy to the Python FastAPI backend).

