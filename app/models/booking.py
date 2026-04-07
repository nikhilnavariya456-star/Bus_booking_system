import enum
from sqlalchemy import Column, Integer, String, Enum, Float, ForeignKey, DateTime, Date, JSON
from datetime import datetime
from app.db.base_class import Base

class BookingStatus(str, enum.Enum):
    completed = "Completed"
    cancelled = "Cancelled"

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    
    # Who bought the ticket
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    # Which specific scheduled journey
    schedule_id = Column(Integer, ForeignKey("schedules.id"), nullable=False, index=True)
    
    # [NEW] Virtual travel date
    travel_date = Column(Date, nullable=False, index=True)
    
    # Booking details
    seats_booked = Column(Integer, nullable=False, default=1)
    total_price = Column(Float, nullable=False)
    
    # Specific seat numbers (e.g., ["1A", "1B"])
    seat_numbers = Column(JSON, nullable=True)

    # [NEW] Multi-passenger details
    passengers = Column(JSON, nullable=True) # [{"name": "...", "age": 20, ...}, ...]

    # Passenger details
    passenger_name   = Column(String(120), nullable=True)
    passenger_age    = Column(Integer, nullable=True)
    passenger_gender = Column(String(20), nullable=True)
    passenger_mobile = Column(String(15), nullable=True)
    
    status = Column(Enum(BookingStatus), default=BookingStatus.completed, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

