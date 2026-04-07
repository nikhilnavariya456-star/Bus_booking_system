from sqlalchemy import Column, Integer, Float, DateTime, Date, ForeignKey, Boolean, JSON
from datetime import datetime

from app.db.base_class import Base


class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)

    route_id = Column(Integer, ForeignKey("routes.id"), nullable=False, index=True)

    bus_id = Column(Integer, ForeignKey("buses.id"), nullable=False, index=True)

    departure_time = Column(DateTime, nullable=False, index=True)

    duration = Column(Float, nullable=False, default=0.0)  # journey duration in hours

    seats_available = Column(Integer, nullable=False)  # available count
    
    # Track which specific seats are booked (e.g. ["1A", "1B"])
    occupied_seats = Column(JSON, nullable=False, default=[])

    is_active = Column(Boolean, default=True, nullable=False)

    # Virtual Recurring Fields
    is_recurring = Column(Boolean, default=False, nullable=False)
    recurring_days = Column(JSON, nullable=True)  # ["Mon", "Tue"]
    start_date = Column(Date, nullable=True)      # Active after this date

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
