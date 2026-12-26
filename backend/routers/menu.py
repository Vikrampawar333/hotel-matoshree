from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid

from ..database import get_db
from ..models import MenuItemModel
from ..schemas import MenuItemCreate, MenuItemUpdate

router = APIRouter(prefix="/menu", tags=["Admin Menu & Services"])


@router.get("")
def list_menu_and_services(db: Session = Depends(get_db)):
    return db.query(MenuItemModel).all()


@router.post("")
def create_menu_item(payload: MenuItemCreate, db: Session = Depends(get_db)):
    item = MenuItemModel(
        id=f"m_{uuid.uuid4().hex[:6]}",
        barcode=f"{'SRV' if payload.itemType == 'service' else 'FD'}-{str(uuid.uuid4().int)[:3]}",
        name=payload.name.strip(),
        category=payload.category.strip(),
        itemType=payload.itemType,
        price=float(payload.price),
        cost=0.0,
        prepTime=int(payload.prepTime),
        dietary="service" if payload.itemType == "service" else payload.dietary,
        spiceLevel=payload.spiceLevel,
        description=payload.description.strip(),
        isAvailable=payload.isAvailable,
        ingredients=[]
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/{item_id}")
def update_menu_item(item_id: str, payload: MenuItemUpdate, db: Session = Depends(get_db)):
    item = db.query(MenuItemModel).filter(MenuItemModel.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(item, field, val)

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}")
def delete_menu_item(item_id: str, db: Session = Depends(get_db)):
    item = db.query(MenuItemModel).filter(MenuItemModel.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    db.delete(item)
    db.commit()
    return {"ok": True, "id": item_id}
