from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional
import re


# =========================
# 🔐 LOCAL SIGNUP
# =========================
class LocalSignupSchema(BaseModel):
    username: str = Field(
        ...,
        min_length=3,
        max_length=50,
        description="Username must be between 3 and 50 characters"
    )

    password: str = Field(
        ...,
        min_length=6,
        max_length=100,
        description="Password must be at least 6 characters and include @ or #"
    )

    @validator("password")
    def validate_password(cls, v):
        if not re.search(r"[@#]", v):
            raise ValueError("Password must contain at least one '@' or '#' character")
        return v


# =========================
# 🔑 LOCAL LOGIN
# =========================
class LocalLoginSchema(BaseModel):
    username: str
    password: str


# =========================
# 🎟️ TOKEN RESPONSE (FIXED 🔥)
# =========================
class TokenResponseSchema(BaseModel):
    access_token: str
    token_type: str
    role: str   # ✅ IMPORTANT (for frontend routing)


# =========================
# 👤 AGENT RESPONSE
# =========================
class AgentResponseSchema(BaseModel):
    id: int
    username: str
    role: str
    is_active: bool
    created_at: Optional[str] = None

    class Config:
        from_attributes = True
class UserResponseSchema(BaseModel):
    id: int
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    role: str

    class Config:
        from_attributes = True