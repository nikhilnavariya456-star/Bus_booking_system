from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey, Boolean, JSON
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


class Route(Base):
    __tablename__ = "routes"

    id = Column(Integer, primary_key=True, index=True)

    from_city = Column(String(100), nullable=False, index=True)

    to_city = Column(String(100), nullable=False, index=True)

    bus_type = Column(Enum(BusType), nullable=False)

    seat_type = Column(Enum(SeatType), nullable=False)

    bus_name = Column(String(100), nullable=False)

    stops = Column(JSON, nullable=True, default=[])

    duration = Column(Float, nullable=False)  # in hours

    price = Column(Float, nullable=False)

    agent_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
