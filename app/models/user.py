from sqlalchemy import Column, Integer, String, DateTime, Enum, Boolean
from datetime import datetime
import enum

from app.db.base_class import Base


# 🔐 Auth Provider Enum
class AuthProvider(str, enum.Enum):
    local = "local"
    google = "google"
    otp = "otp"


# 👤 Role Enum
class UserRole(str, enum.Enum):
    user = "user"
    agent = "agent"
    admin = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=True)

    email = Column(String(255), unique=True, index=True, nullable=True)

    username = Column(String(100), unique=True, index=True, nullable=True)

    password = Column(String(255), nullable=True)

    google_id = Column(String(255), nullable=True)

    auth_provider = Column(
        Enum(AuthProvider),
        default=AuthProvider.local,
        nullable=False
    )

    role = Column(
        Enum(UserRole),
        default=UserRole.user,
        nullable=False
    )

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)