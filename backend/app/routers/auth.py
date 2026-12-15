from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.database import get_session
from app.models import User
from app.schemas import AdminCreate, AdminLogin, TokenResponse
from app.services.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/api/auth", tags=["Autentikasi Admin"])

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_admin(data: AdminCreate, session: Session = Depends(get_session)):
    existing_user = session.exec(select(User).where(User.email == data.email)).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email sudah terdaftar")

    new_admin = User(
        email=data.email,
        hashed_password=hash_password(data.password),
        full_name=data.full_name
    )
    session.add(new_admin)
    session.commit()
    session.refresh(new_admin)
    return {"pesan": "Akun admin berhasil dibuat", "email": new_admin.email}

@router.post("/login", response_model=TokenResponse)
def login_admin(data: AdminLogin, session: Session = Depends(get_session)):
    admin = session.exec(select(User).where(User.email == data.email)).first()
    if not admin or not verify_password(data.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau password salah"
        )

    token = create_access_token({"sub": admin.email})
    return TokenResponse(access_token=token, full_name=admin.full_name)