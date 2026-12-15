import random
import string
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlmodel import Session, select
from app.database import get_session
from app.models import Order, OrderItem, Product, User
from app.schemas import OrderCreate, OrderRead, OrderItemRead, OrderStatusUpdate
from app.services.security import get_current_admin
from app.services.cloudinary_service import upload_image_to_cloudinary

router = APIRouter(prefix="/api/orders", tags=["Transaksi & Pelacakan Pesanan"])

def generate_order_code() -> str:
    tanggal = datetime.now().strftime("%Y%m%d")
    kode_acak = "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
    return f"BKT-{tanggal}-{kode_acak}"

def build_order_response(order: Order, session: Session) -> OrderRead:
    saved_items = session.exec(
        select(OrderItem).where(OrderItem.order_id == order.id)
    ).all()
    return OrderRead(
        id=order.id,
        order_code=order.order_code,
        customer_name=order.customer_name,
        customer_whatsapp=order.customer_whatsapp,
        recipient_name=order.recipient_name,
        delivery_address=order.delivery_address,
        delivery_date=order.delivery_date,
        delivery_time=order.delivery_time,
        total_amount=order.total_amount,
        payment_method=order.payment_method,
        payment_status=order.payment_status,
        order_status=order.order_status,
        created_at=order.created_at,
        items=[OrderItemRead.model_validate(item, from_attributes=True) for item in saved_items]
    )


# 1. Unggah Foto Referensi Buket dari Pelanggan (Opsional saat Checkout)
@router.post("/upload-reference")
def upload_reference_image(file: UploadFile = File(...)):
    image_url = upload_image_to_cloudinary(file, folder="toko-buket/references")
    return {"reference_image_url": image_url}


# 2. Buat Pesanan Baru / Checkout Pelanggan (Publik tanpa Login)
@router.post("", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderCreate, session: Session = Depends(get_session)):
    if not data.items:
        raise HTTPException(status_code=400, detail="Daftar item pesanan tidak boleh kosong")

    for item in data.items:
        product = session.get(Product, item.product_id)
        if not product or not product.is_active:
            raise HTTPException(
                status_code=404,
                detail=f"Produk dengan ID {item.product_id} tidak ditemukan atau tidak aktif"
            )

    new_order = Order(
        order_code=generate_order_code(),
        customer_name=data.customer_name,
        customer_whatsapp=data.customer_whatsapp,
        recipient_name=data.recipient_name,
        delivery_address=data.delivery_address,
        delivery_date=data.delivery_date,
        delivery_time=data.delivery_time,
        total_amount=data.total_amount,
        payment_method=data.payment_method,
    )
    session.add(new_order)
    session.flush()

    for item in data.items:
        order_item = OrderItem(
            order_id=new_order.id,
            product_id=item.product_id,
            quantity=item.quantity,
            wrapping_color=item.wrapping_color,
            greeting_card_text=item.greeting_card_text,
            reference_image_url=item.reference_image_url,
            subtotal=item.subtotal,
        )
        session.add(order_item)

    session.commit()
    session.refresh(new_order)
    return build_order_response(new_order, session)


# 3. Lacak Status Pesanan berdasarkan Kode Nota (Publik)
@router.get("/track/{order_code}", response_model=OrderRead)
def track_order(order_code: str, session: Session = Depends(get_session)):
    order = session.exec(
        select(Order).where(Order.order_code == order_code.upper())
    ).first()
    if not order:
        raise HTTPException(status_code=404, detail="Kode pesanan tidak ditemukan")
    return build_order_response(order, session)


# 4. Lihat Semua Pesanan Masuk (Khusus Admin)
@router.get("", response_model=List[OrderRead])
def get_all_orders(
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin)
):
    orders = session.exec(select(Order).order_by(Order.created_at.desc())).all()
    return [build_order_response(order, session) for order in orders]


# 5. Perbarui Status Pembayaran & Pengerjaan Buket (Khusus Admin)
@router.patch("/{order_id}/status", response_model=OrderRead)
def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    session: Session = Depends(get_session),
    admin: User = Depends(get_current_admin)
):
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Pesanan tidak ditemukan")

    if data.payment_status is not None:
        order.payment_status = data.payment_status
    if data.order_status is not None:
        order.order_status = data.order_status

    session.add(order)
    session.commit()
    session.refresh(order)
    return build_order_response(order, session)