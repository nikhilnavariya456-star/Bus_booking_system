from sqlalchemy import Column, Integer, String, Enum, Boolean, ForeignKey, DateTime
from datetime import datetime
import enum

from app.db.base_class import Base


class BusType(str, enum.Enum):
    ac = "AC"
    non_ac = "Non-AC"


class SeatType(str, enum.Enum):
    sleeper = "Sleeper"
    seater = "Seater"
    local = "Local"


class Bus(Base):
    __tablename__ = "buses"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)

    bus_type = Column(Enum(BusType), nullable=False)

    seat_type = Column(Enum(SeatType), nullable=False)

    capacity = Column(Integer, nullable=False)  # total seats

    is_active = Column(Boolean, default=True, nullable=False)

    agent_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
