from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from app.db.base_class import Base


class City(Base):
    __tablename__ = "cities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False, index=True)
    state = Column(String(100), nullable=False, default="Rajasthan")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
