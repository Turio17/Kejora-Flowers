from datetime import datetime, timezone
from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship

# 1. Tabel Admin
class User(SQLModel, table=True):
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    full_name: str


# 2. Tabel Kategori (Sisi 1 dari relasi 1:N ke products)
class Category(SQLModel, table=True):
    __tablename__ = "categories"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True)
    slug: str = Field(unique=True, index=True)

    products: List["Product"] = Relationship(back_populates="category")


# 3. Tabel Produk Buket (Sisi N dari categories, Sisi 1 dari order_items)
class Product(SQLModel, table=True):
    __tablename__ = "products"

    id: Optional[int] = Field(default=None, primary_key=True)
    category_id: int = Field(foreign_key="categories.id")
    name: str
    description: str
    base_price: int
    image_url: str
    badge_text: str = Field(default="Custom Ready")
    is_active: bool = Field(default=True)

    category: Optional[Category] = Relationship(back_populates="products")
    order_items: List["OrderItem"] = Relationship(back_populates="product")


# 4. Tabel Nota Pesanan (Sisi 1 dari relasi 1:N ke order_items)
class Order(SQLModel, table=True):
    __tablename__ = "orders"

    id: Optional[int] = Field(default=None, primary_key=True)
    order_code: str = Field(unique=True, index=True)
    customer_name: str
    customer_whatsapp: str
    recipient_name: str
    delivery_address: str
    delivery_date: str
    delivery_time: str
    total_amount: int
    payment_method: str
    payment_status: str = Field(default="Belum Bayar")
    order_status: str = Field(default="Pending")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    items: List["OrderItem"] = Relationship(back_populates="order")


# 5. Tabel Rincian Item & Kustomisasi Buket (Sisi N dari orders dan products)
class OrderItem(SQLModel, table=True):
    __tablename__ = "order_items"

    id: Optional[int] = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="orders.id")
    product_id: int = Field(foreign_key="products.id")
    quantity: int = Field(default=1)
    wrapping_color: str
    greeting_card_text: Optional[str] = None
    reference_image_url: Optional[str] = None
    subtotal: int

    order: Optional[Order] = Relationship(back_populates="items")
    product: Optional[Product] = Relationship(back_populates="order_items")