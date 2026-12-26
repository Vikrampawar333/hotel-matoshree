from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from contextlib import asynccontextmanager
import os
import socket
import uvicorn

from .database import engine, Base, SessionLocal, get_db
from .models import (
    TableModel, MenuItemModel, OrderModel,
    BillModel, StaffModel, RestaurantConfigModel
)
from .seed_data import (
    SEED_RESTAURANT_CONFIG, SEED_TABLES, SEED_MENU_ITEMS,
    SEED_ORDERS, SEED_BILLS, SEED_STAFF
)
from .routers import tables, pos, kds, billing, stats, staff, menu, reports
from .routers.staff import serialize_staff


def get_lan_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        try:
            return socket.gethostbyname(socket.gethostname())
        except Exception:
            return "127.0.0.1"


def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(RestaurantConfigModel).count() == 0:
            db.add(RestaurantConfigModel(**SEED_RESTAURANT_CONFIG))

        if db.query(TableModel).count() == 0:
            for t in SEED_TABLES:
                db.add(TableModel(**t))

        if db.query(MenuItemModel).count() == 0:
            for m in SEED_MENU_ITEMS:
                db.add(MenuItemModel(**m))

        if db.query(StaffModel).count() == 0:
            for s in SEED_STAFF:
                db.add(StaffModel(**s))

        if db.query(OrderModel).count() == 0:
            for o in SEED_ORDERS:
                db.add(OrderModel(**o))

        if db.query(BillModel).count() == 0:
            for b in SEED_BILLS:
                db.add(BillModel(**b))

        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Hotel Matoshree API — Customer QR, Staff Mobile & Admin Control",
    description="Complete 3-Role Hotel Management System for Hotel Matoshree",
    version="3.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "online",
        "platform": "Hotel Matoshree",
        "version": "3.0.0"
    }


@app.get("/api/network-info", tags=["Network"])
def network_info():
    return {
        "lanIp": get_lan_ip(),
        "frontendPort": int(os.environ.get("PORT", "3000")),
        "backendPort": int(os.environ.get("PORT", "8000"))
    }


@app.get("/api/sync", tags=["Live Sync"])
def get_live_sync_state(db: Session = Depends(get_db)):
    tbls = db.query(TableModel).all()
    ords = db.query(OrderModel).order_by(OrderModel.createdAt.desc()).all()
    bls = db.query(BillModel).order_by(BillModel.createdAt.desc()).all()
    menu_items = db.query(MenuItemModel).all()
    staff_rows = db.query(StaffModel).order_by(StaffModel.createdAt.desc()).all()
    return {
        "tables": tbls,
        "orders": ords,
        "bills": {b.billId: b for b in bls},
        "menuItems": menu_items,
        "staff": [serialize_staff(s) for s in staff_rows]
    }


app.include_router(tables.router, prefix="/api")
app.include_router(pos.router, prefix="/api")
app.include_router(kds.router, prefix="/api")
app.include_router(billing.router, prefix="/api")
app.include_router(stats.router, prefix="/api")
app.include_router(staff.router, prefix="/api")
app.include_router(menu.router, prefix="/api")
app.include_router(reports.router, prefix="/api")


VIDEOS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "videos"))
PUBLIC_VIDEOS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "videos"))


@app.get("/api/videos", tags=["Video Guide"])
def list_videos():
    results = []
    seen = set()
    for folder in [VIDEOS_DIR, PUBLIC_VIDEOS_DIR]:
        if os.path.isdir(folder):
            for fname in sorted(os.listdir(folder)):
                if fname.lower().endswith((".mp4", ".webm")) and fname not in seen:
                    seen.add(fname)
                    full = os.path.join(folder, fname)
                    results.append({
                        "filename": fname,
                        "sizeMB": round(os.path.getsize(full) / (1024 * 1024), 2),
                        "url": f"/api/videos/{fname}"
                    })
    return {"folder": VIDEOS_DIR, "videos": results}


@app.get("/api/videos/{filename}", tags=["Video Guide"])
def stream_video(filename: str):
    safe_name = os.path.basename(filename)
    for folder in [VIDEOS_DIR, PUBLIC_VIDEOS_DIR]:
        candidate = os.path.join(folder, safe_name)
        if os.path.isfile(candidate):
            media_type = "video/webm" if safe_name.lower().endswith(".webm") else "video/mp4"
            return FileResponse(candidate, media_type=media_type, filename=safe_name)
    raise HTTPException(status_code=404, detail="Video not found")


# Serve built React frontend (dist/) for 1-click Local Hotel PC & Cloud VPS single-server deployment
DIST_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "dist"))
if os.path.isdir(os.path.join(DIST_DIR, "assets")):
    app.mount("/assets", StaticFiles(directory=os.path.join(DIST_DIR, "assets")), name="assets")
if os.path.isdir(os.path.join(DIST_DIR, "videos")):
    app.mount("/videos", StaticFiles(directory=os.path.join(DIST_DIR, "videos")), name="videos")


@app.get("/{full_path:path}", include_in_schema=False)
def serve_spa(full_path: str):
    if full_path == "api" or full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found")
    if os.path.isdir(DIST_DIR):
        candidate = os.path.abspath(os.path.join(DIST_DIR, full_path))
        if candidate.startswith(DIST_DIR) and os.path.isfile(candidate):
            return FileResponse(candidate)
        index_html = os.path.join(DIST_DIR, "index.html")
        if os.path.isfile(index_html):
            return FileResponse(index_html)
    return {"status": "online", "message": "Frontend dist/ not built yet. Run npm run build."}


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("backend.main:app", host="0.0.0.0", port=port, reload=True)
