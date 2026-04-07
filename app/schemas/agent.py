from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date


# =========================
# ROUTE SCHEMAS
# =========================

class RouteCreateSchema(BaseModel):
    from_city: str = Field(..., min_length=1)
    to_city: str = Field(..., min_length=1)
    bus_type: str  # "AC" or "Non-AC"
    seat_type: str  # "Sleeper", "Seater", "Local"
    bus_name: str = Field(..., min_length=1)
    stops: list[str] = Field(default_factory=list)
    duration: float = Field(..., gt=0)
    price: float = Field(..., gt=0)


class RouteUpdateSchema(BaseModel):
    from_city: Optional[str] = None
    to_city: Optional[str] = None
    bus_type: Optional[str] = None
    seat_type: Optional[str] = None
    bus_name: Optional[str] = None
    stops: Optional[list[str]] = None
    duration: Optional[float] = None
    price: Optional[float] = None
    is_active: Optional[bool] = None


class RouteResponseSchema(BaseModel):
    id: int
    from_city: str
    to_city: str
    bus_type: str
    seat_type: str
    bus_name: str
    stops: list[str]
    duration: float
    price: float
    is_active: bool
    agent_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# =========================
# BUS SCHEMAS
# =========================

class BusCreateSchema(BaseModel):
    name: str = Field(..., min_length=1)
    bus_type: str  # "AC" or "Non-AC"
    seat_type: str  # "Sleeper", "Seater", "Local"
    capacity: int = Field(..., gt=0)


class BusUpdateSchema(BaseModel):
    name: Optional[str] = None
    bus_type: Optional[str] = None
    seat_type: Optional[str] = None
    capacity: Optional[int] = None
    is_active: Optional[bool] = None


class BusResponseSchema(BaseModel):
    id: int
    name: str
    bus_type: str
    seat_type: str
    capacity: int
    is_active: bool
    agent_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# =========================
# SCHEDULE SCHEMAS
# =========================

class ScheduleCreateSchema(BaseModel):
    route_id: int
    bus_id: int
    departure_time: datetime
    duration: float = Field(..., gt=0, description="Journey duration in hours")
    seats_available: int = Field(..., gt=0)
    
    is_recurring: bool = False
    recurring_days: Optional[List[str]] = Field(default=None, description="List of weekdays (Mon, Tue, etc.)")
    start_date: Optional[date] = None


class ScheduleUpdateSchema(BaseModel):
    departure_time: Optional[datetime] = None
    duration: Optional[float] = None
    seats_available: Optional[int] = None
    is_active: Optional[bool] = None


class ScheduleResponseSchema(BaseModel):
    id: int
    route_id: int
    bus_id: int
    departure_time: datetime
    duration: float
    seats_available: int
    is_active: bool
    
    is_recurring: bool
    recurring_days: Optional[List[str]] = None
    start_date: Optional[date] = None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


