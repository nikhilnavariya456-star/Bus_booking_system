from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from app.db.base_class import Base

class MasterOption(Base):
    """
    Generic table for storing master data options such as Bus Types and Seat Types.
    """
    __tablename__ = "master_options"

    id = Column(Integer, primary_key=True, index=True)
    
    # "bus_type", "seat_type", etc.
    category = Column(String(50), nullable=False, index=True)
    
    # "AC", "Non-AC", "Sleeper", etc.
    value = Column(String(100), nullable=False)
    
    # "Air Conditioned", etc.
    label = Column(String(100), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
