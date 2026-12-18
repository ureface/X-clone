from fastapi import Depends, HTTPException, status, APIRouter, Query, BackgroundTasks
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import verify_password, create_access_token, get_password_hash
from app.schemas.auth import Token, LoginRequest, ForgotPasswordRequest, ResetPasswordConfirm, EmailResetConfirm, EmailVerifyRequest, ResendCodeRequest
from app.schemas.user import UserCreate, UserResponse
from app.api.dependencies import get_current_user
from app.models.user import User
from fastapi import Depends, HTTPException, status, APIRouter, Query, BackgroundTasks, Request
from fastapi.concurrency import run_in_threadpool
from app.utils.verification import create_verification_code, check_verification_code
from app.utils.email import send_reset_email, send_email_change_verification, send_registration_code
from app.utils.rate_limit import check_rate_limit
from app.crud import user as user_crud
from app.utils.exceptions import UserAlreadyExistsException, InvalidCredentialsException


router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    existing_user = await run_in_threadpool(user_crud.get_user_by_email, db, user_data.email)
    if existing_user:
        raise UserAlreadyExistsException("User with this email already exists")

    existing_user = await run_in_threadpool(user_crud.get_user_by_username, db, user_data.username)
    if existing_user:
        raise UserAlreadyExistsException("User with this username already exists")

    user = await run_in_threadpool(user_crud.create_user, db, user_data)
    code = await create_verification_code(user.email)
    background_tasks.add_task(send_registration_code, user.email, code)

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

    if not user.is_email_verified:
        raise HTTPException(status_code=403, detail="Email not verified")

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

@router.post("/verify-email")
async def verify_email(data: EmailVerifyRequest, db: Session = Depends(get_db)):
    if not await check_verification_code(data.email, data.code):
        raise HTTPException(status_code=400, detail="Invalid or expired code")
    user = await run_in_threadpool(user_crud.get_user_by_email, db, data.email)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired code")
    user.is_email_verified = True
    await run_in_threadpool(db.commit)
    return {"message": "Email verified"}

@router.post("/resend-code")
async def resend_code(data: ResendCodeRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    await check_rate_limit(f"ratelimit:resend:{email}", limit=3, window=600)
    user = await run_in_threadpool(user_crud.get_user_by_email, db, email)
    if user and not user.is_email_verified:
        code = await create_verification_code(user.email)
        background_tasks.add_task(send_registration_code, user.email, code)
    return {"message": "If the account exists, a new code was sent"}

@router.post("/reset-email")
def reset_email(
    login_data: EmailResetConfirm,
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

    reset_token = user_crud.generate_email_change_token(db, current_user.id, login_data.new_email)

    send_email_change_verification(login_data.new_email, reset_token)

    return {"message": "Verification email sent"}

@router.get("/reset-email/confirm")
def verify_email_reset(
    token: str = Query(...),
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_email_change_token(db, token)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    new_email = user.email_change_new
    if not new_email:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    expires = user.email_change_expires
    if expires is None:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    if user_crud.get_user_by_email(db, new_email):
        raise HTTPException(status_code=400, detail="Email already in use")

    user.email = new_email
    user.email_change_token = None
    user.email_change_new = None
    user.email_change_expires = None

    db.commit()

    return {"message": "Email changed successfully"}

@router.post("/forgot-password")
async def forget_password(\
    data: ForgotPasswordRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    email = data.email.strip().lower()
    client_ip = request.client.host if request.client else "unknown"

    await check_rate_limit(f"ratelimit:forgot-password:{email}", limit=3, window=600)
    await check_rate_limit(f"ratelimit:forgot-password:ip:{client_ip}", limit=10, window=600)

    user = await run_in_threadpool(lambda: db.query(User).filter(func.lower(User.email) == email).first())

    if user:
        reset_token = await run_in_threadpool(
            user_crud.generate_reset_token,
            db,
            user.id
        )

        background_tasks.add_task(
            send_reset_email,
            user.email,
            reset_token
        )

    return {"message": "If the email exists, an email was sent"}

@router.post("/reset-password")
async def request_reset_password(
    background_tasks: BackgroundTasks,
    request: ForgotPasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    email = request.email.strip().lower()
    await check_rate_limit(f"ratelimit:password-reset:{current_user.id}", limit=3, window=600)
    if email != current_user.email.strip().lower():
        return {"message": "If the email exists, an email was sent"}

    reset_token = await run_in_threadpool(user_crud.generate_reset_token, db, current_user.id)

    background_tasks.add_task(send_reset_email, email, reset_token)

    return {"message": "If the email exists, an email was sent"}

@router.post("/reset-password/confirm")
def confirm_reset_password(
    request: ResetPasswordConfirm,
    db: Session = Depends(get_db)
):
    user = user_crud.get_user_by_reset_token(db, request.token)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired token")

    expires = user.reset_token_expires
    if expires is None:
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Invalid or expired token")


    user.hashed_password = get_password_hash(request.new_password)
    user.reset_token = None
    user.reset_token_expires = None
    db.commit()

    return {"message": "Password reset successfully"}
