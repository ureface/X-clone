from fastapi import Depends, HTTPException, status, APIRouter
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import verify_password, create_access_token
from app.schemas.auth import Token, LoginRequest
from app.schemas.user import UserCreate, UserResponse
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
    login_data = LoginRequest,
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_email_or_username(db, login_data.email_or_username)

    if not user:
        raise InvalidCredentialsException()

    if not verify_password(login_data.password, user.hased_password):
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
