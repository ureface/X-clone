from fastapi import Depends, HTTPException, status, APIRouter
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import verify_password, create_access_token, get_password_hash
from app.schemas.auth import Token, LoginRequest, EmailReset, ForgotPasswordRequest, ResetPasswordConfirm
from app.schemas.user import UserCreate, UserResponse
from app.api.dependencies import get_current_user
from app.models.user import User
from app.utils.email import send_reset_email
from app.crud import user as user_crud
from app.utils.exceptions import UserAlreadyExistsException, InvalidCredentialsException


router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = user_crud.get_user_by_email(db, user_data.email)

    if existing_user:
        raise UserAlreadyExistsException("User with this email already exists")

    existing_user = user_crud.get_user_by_username(db, user_data.username)

    if existing_user:
        raise UserAlreadyExistsException("User with this username already exists")

    user = user_crud.create_user(db, user_data)

    return user

@router.post("/login", response_model=Token)
def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_email_or_username(db, login_data.email_or_username)

    if not user:
        raise InvalidCredentialsException()

    if not verify_password(login_data.password, user.hashed_password):
        raise InvalidCredentialsException()

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user account"
        )

    access_token = create_access_token(data={"sub": str(user.id)})

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.post("/reset-email")
def reset_email(
    login_data: EmailReset,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(login_data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Wrong password")

    if login_data.new_email == current_user.email:
        raise HTTPException(status_code = status.HTTP_400_BAD_REQUEST, detail="New email must be different from current")

    existing = user_crud.get_user_by_email(db, login_data.new_email)
    if existing:
        raise HTTPException(status_code = status.HTTP_400_BAD_REQUEST, detail="Email already in use")

    current_user.email = login_data.new_email
    db.commit()

    return {"message": "Email updated"}

@router.post("/reset-password")
def request_reset_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    email = request.email.strip().lower()
    user = user_crud.get_user_by_email(db, email)
    if not user:
        return {"message": "If email exist - mail was sends"}

    reset_token = user_crud.generate_reset_token(db, user.id)

    send_reset_email(email, reset_token)

    return {"message": "If email exist - mail was sends"}

@router.post("/reset-password/confirm")
def confirm_reset_password(
    request: ResetPasswordConfirm,
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_reset_token(db, request.token)

    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    user.hashed_password = get_password_hash(request.new_password)
    user.reset_token = None
    db.commit()

    return {"message": "Password reset successfully"}
