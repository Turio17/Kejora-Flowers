from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

# --- Autentikasi Admin ---
class AdminCreate(BaseModel):
    email: str
    password: str
    full_name: str

class AdminLogin(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    full_name: str

# --- Kategori ---
class CategoryCreate(BaseModel):
    name: str
    slug: str

class CategoryRead(BaseModel):
    id: int
    name: str
    slug: str

# --- Produk Buket ---
class ProductRead(BaseModel):
    id: int
    category_id: int
    name: str
    description: str
    base_price: int
    image_url: str
    badge_text: str = "Custom Ready"
    is_active: bool

    class Config:
        from_attributes = True

# --- Pesanan & Rincian Item ---
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = 1
    wrapping_color: str
    greeting_card_text: Optional[str] = None
    reference_image_url: Optional[str] = None
    subtotal: int

class OrderCreate(BaseModel):
    customer_name: str
    customer_whatsapp: str
    recipient_name: str
    delivery_address: str
    delivery_date: str
    delivery_time: str
    total_amount: int
    payment_method: str
    items: List[OrderItemCreate]

class OrderStatusUpdate(BaseModel):
    payment_status: Optional[str] = None
    order_status: Optional[str] = None

class OrderItemRead(BaseModel):
    id: int
    product_id: int
    quantity: int
    wrapping_color: str
    greeting_card_text: Optional[str]
    reference_image_url: Optional[str]
    subtotal: int

class OrderRead(BaseModel):
    id: int
    order_code: str
    customer_name: str
    customer_whatsapp: str
    recipient_name: str
    delivery_address: str
    delivery_date: str
    delivery_time: str
    total_amount: int
    payment_method: str
    payment_status: str
    order_status: str
    created_at: datetime
    items: List[OrderItemRead] = []