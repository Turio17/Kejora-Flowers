import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from pydantic import BaseModel
from sqlalchemy import text
from sqlmodel import Session, select
from app.database import get_session
from app.models import Category, Product, User
from app.schemas import CategoryCreate, CategoryRead, ProductRead
from app.services.security import get_current_admin
from app.services.cloudinary_service import upload_image_to_cloudinary

router = APIRouter(prefix="/api", tags=["Kategori & Katalog Produk"])

_badge_column_verified = False

DEFAULT_REQUEST_OPTIONS = {
    "flowers": [
        {"name": "Mawar Merah", "extra": 0},
        {"name": "Mawar Pink Pastel", "extra": 0},
        {"name": "Mawar Putih", "extra": 0},
        {"name": "Bunga Matahari", "extra": 10000},
        {"name": "Lily Putih / Pink", "extra": 25000},
        {"name": "Tulip", "extra": 25000},
        {"name": "Krisan / Gompie", "extra": 0},
        {"name": "Baby Breath", "extra": 0},
        {"name": "Pikok / Aster", "extra": 0},
        {"name": "Daun Eucalyptus", "extra": 0},
        {"name": "Bunga Artificial Premium", "extra": 0},
        {"name": "Buket Uang / Snack", "extra": 15000},
    ],
    "sizes": [
        {"id": "mini", "label": "Mini (1–3 Tangkai)", "price": 55000},
        {"id": "small", "label": "Small (5–7 Tangkai)", "price": 110000},
        {"id": "medium", "label": "Medium (10–12 Tangkai)", "price": 175000},
        {"id": "large", "label": "Large (15–20 Tangkai)", "price": 265000},
        {"id": "grand", "label": "Grand (25+ Tangkai)", "price": 380000},
    ],
    "paper_types": [
        "Cellophane Korean (Matte)",
        "Cellophane Gold List (Bingkai Emas)",
        "Tissue Paper (Kertas Tisu Lembut)",
        "Kraft Paper (Rustic Cokelat)",
        "Spunbond Premium",
        "Jaring / Mesh Snow Dot",
    ],
    "paper_colors": [
        {"name": "Dusty Pink", "hex": "#dcb4b8"},
        {"name": "Warm Cream Ivory", "hex": "#f5efe6"},
        {"name": "Botanical Sage", "hex": "#b7c4b1"},
        {"name": "Charcoal Matte Black", "hex": "#383635"},
        {"name": "Soft Lilac Pastel", "hex": "#cfc3df"},
        {"name": "Champagne Beige", "hex": "#e2d2be"},
        {"name": "Pure White", "hex": "#ffffff"},
        {"name": "Maroon Wine", "hex": "#7a2e3a"},
        {"name": "Sky Baby Blue", "hex": "#bfd7ea"},
        {"name": "Terracotta Peach", "hex": "#dfb09a"},
    ],
    "addons": [
        {"name": "Pita Satin Premium", "price": 0},
        {"name": "Kartu Ucapan Cetak", "price": 0},
        {"name": "Boneka Wisuda Mini", "price": 25000},
        {"name": "Topper Akrilik Ucapan", "price": 15000},
        {"name": "Lampu LED Mini", "price": 15000},
        {"name": "Mahkota / Kupu-Kupu 3D", "price": 15000},
    ],
}


class ProductBadgeUpdate(BaseModel):
    badge_text: str


class FlowerOptionItem(BaseModel):
    name: str
    extra: int = 0


class SizeOptionItem(BaseModel):
    id: str
    label: str
    price: int


class PaperColorItem(BaseModel):
    name: str
    hex: str


class AddonOptionItem(BaseModel):
    name: str
    price: int = 0


class RequestOptionsPayload(BaseModel):
    flowers: List[FlowerOptionItem]
    sizes: List[SizeOptionItem]
    paper_types: List[str]
    paper_colors: List[PaperColorItem]
    addons: List[AddonOptionItem]


def ensure_badge_column(session: Session):
    global _badge_column_verified
    if _badge_column_verified:
        return
    try:
        session.execute(
            text(
                "ALTER TABLE products ADD COLUMN IF NOT EXISTS badge_text VARCHAR(100) DEFAULT 'Custom Ready'"
            )
        )
        session.commit()
        _badge_column_verified = True
    except Exception:
        session.rollback()


def ensure_request_options_table(session: Session):
    session.execute(
        text(
            """
            CREATE TABLE IF NOT EXISTS request_options_config (
                id INTEGER PRIMARY KEY,
                config_json TEXT NOT NULL
            )
            """
        )
    )
    session.commit()


@router.get("/request-options")
def get_request_options(session: Session = Depends(get_session)):
    ensure_request_options_table(session)
    row = session.execute(
        text("SELECT config_json FROM request_options_config WHERE id = 1")
    ).first()

    if not row:
        default_str = json.dumps(DEFAULT_REQUEST_OPTIONS, ensure_ascii=False)
        session.execute(
            text(
                "INSERT INTO request_options_config (id, config_json) VALUES (1, :cfg)"
            ),
            {"cfg": default_str},
        )
        session.commit()
        return DEFAULT_REQUEST_OPTIONS

    try:
        parsed = json.loads(row[0])
        return {
            "flowers": parsed.get("flowers", DEFAULT_REQUEST_OPTIONS["flowers"]),
            "sizes": parsed.get("sizes", DEFAULT_REQUEST_OPTIONS["sizes"]),
            "paper_types": parsed.get(
                "paper_types", DEFAULT_REQUEST_OPTIONS["paper_types"]
            ),
            "paper_colors": parsed.get(
                "paper_colors", DEFAULT_REQUEST_OPTIONS["paper_colors"]
            ),
            "addons": parsed.get("addons", DEFAULT_REQUEST_OPTIONS["addons"]),
        }
    except Exception:
        return DEFAULT_REQUEST_OPTIONS


@router.put("/request-options")
def update_request_options(
    payload: RequestOptionsPayload,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    ensure_request_options_table(session)
    data_dict = (
        payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
    )
    serialized = json.dumps(data_dict, ensure_ascii=False)

    existing = session.execute(
        text("SELECT id FROM request_options_config WHERE id = 1")
    ).first()
    if existing:
        session.execute(
            text("UPDATE request_options_config SET config_json = :cfg WHERE id = 1"),
            {"cfg": serialized},
        )
    else:
        session.execute(
            text(
                "INSERT INTO request_options_config (id, config_json) VALUES (1, :cfg)"
            ),
            {"cfg": serialized},
        )
    session.commit()
    return data_dict


@router.get("/categories", response_model=List[CategoryRead])
def get_categories(session: Session = Depends(get_session)):
    return session.exec(select(Category)).all()


@router.post("/categories", response_model=CategoryRead, status_code=status.HTTP_201_CREATED)
def create_category(
    data: CategoryCreate,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    existing = session.exec(select(Category).where(Category.slug == data.slug)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Nama kategori sudah digunakan")

    category = Category(name=data.name, slug=data.slug)
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


@router.put("/categories/{category_id}", response_model=CategoryRead)
def update_category(
    category_id: int,
    data: CategoryCreate,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    existing = session.exec(
        select(Category).where(Category.slug == data.slug, Category.id != category_id)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Nama kategori sudah digunakan")

    category.name = data.name
    category.slug = data.slug
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    has_products = session.exec(
        select(Product).where(Product.category_id == category_id, Product.is_active == True)
    ).first()
    if has_products:
        raise HTTPException(
            status_code=400,
            detail="Kategori tidak bisa dihapus karena masih digunakan oleh produk aktif",
        )

    session.delete(category)
    session.commit()
    return {"pesan": "Kategori berhasil dihapus"}


@router.get("/products", response_model=List[ProductRead])
def get_products(
    category_id: Optional[int] = None,
    session: Session = Depends(get_session),
):
    ensure_badge_column(session)
    query = select(Product).where(Product.is_active == True)
    if category_id is not None:
        query = query.where(Product.category_id == category_id)
    query = query.order_by(Product.id.desc())
    return session.exec(query).all()


@router.get("/products/{product_id}", response_model=ProductRead)
def get_product_detail(product_id: int, session: Session = Depends(get_session)):
    ensure_badge_column(session)
    product = session.get(Product, product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")
    return product


@router.post("/products", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def create_product(
    category_id: int = Form(...),
    name: str = Form(...),
    description: str = Form(...),
    base_price: int = Form(...),
    badge_text: str = Form("Custom Ready"),
    image: UploadFile = File(...),
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    ensure_badge_column(session)
    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    image_url = upload_image_to_cloudinary(image, folder="toko-buket/products")

    new_product = Product(
        category_id=category_id,
        name=name,
        description=description,
        base_price=base_price,
        badge_text=badge_text.strip() or "Custom Ready",
        image_url=image_url,
    )
    session.add(new_product)
    session.commit()
    session.refresh(new_product)
    return new_product


@router.put("/products/{product_id}", response_model=ProductRead)
def update_product(
    product_id: int,
    category_id: int = Form(...),
    name: str = Form(...),
    description: str = Form(...),
    base_price: int = Form(...),
    badge_text: str = Form("Custom Ready"),
    image: Optional[UploadFile] = File(None),
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    ensure_badge_column(session)
    product = session.get(Product, product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

    category = session.get(Category, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")

    if image and image.filename:
        product.image_url = upload_image_to_cloudinary(image, folder="toko-buket/products")

    product.category_id = category_id
    product.name = name
    product.description = description
    product.base_price = base_price
    product.badge_text = badge_text.strip() or "Custom Ready"

    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.patch("/products/{product_id}/badge", response_model=ProductRead)
def update_product_badge(
    product_id: int,
    data: ProductBadgeUpdate,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    ensure_badge_column(session)
    product = session.get(Product, product_id)
    if not product or not product.is_active:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

    product.badge_text = data.badge_text.strip() or "Custom Ready"
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.delete("/products/{product_id}")
def deactivate_product(
    product_id: int,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin),
):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan")

    product.is_active = False
    session.add(product)
    session.commit()
    return {"pesan": "Produk berhasil dinonaktifkan dari katalog"}