from pydantic import BaseModel, Field, EmailStr


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    user_id: int | None = None

class EmailVerifyRequest(BaseModel):
    email: EmailStr
    code: str = Field(pattern=r"^\d{6}$")

class ResendCodeRequest(BaseModel):
    email: EmailStr

class LoginRequest(BaseModel):
    email_or_username: str = Field(max_length=64)
    password: str = Field(min_length=6, max_length=72)

class EmailReset(BaseModel):
    current_password: str = Field(min_length=6)

class EmailResetConfirm(BaseModel):
    current_password: str = Field(min_length=6)
    new_email: EmailStr = Field(max_length=64)

class ForgotPasswordRequest(BaseModel):
    email: EmailStr = Field(max_length=64)

class ResetPasswordConfirm(BaseModel):
    token: str
    new_password: str = Field(min_length=6, max_length=72)
