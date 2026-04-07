from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date
from app.models.booking import BookingStatus

class ScheduleSearchSchema(BaseModel):
    from_city: Optional[str] = None
    to_city: Optional[str] = None
    date: Optional[str] = None # Optional date string

class PassengerSchema(BaseModel):
    name: str
    age: int
    gender: str
    mobile: str

class BookingCreateSchema(BaseModel):
    schedule_id: int
    travel_date: str = Field(..., description="YYYY-MM-DD")
    seat_numbers: List[str] = Field(..., min_items=1)
    passengers: List[PassengerSchema] = Field(..., min_items=1)
    # backward fallback
    passenger_name: Optional[str] = None
    passenger_age: Optional[int] = None
    passenger_gender: Optional[str] = None
    passenger_mobile: Optional[str] = None

class BookingResponseSchema(BaseModel):
    booking_id: int
    schedule_id: int
    seats_booked: int
    total_price: float
    status: BookingStatus
    booking_date: datetime
    travel_date: date
    from_city: str
    to_city: str
    departure_time: datetime
    duration: float
    bus_id: int
    bus_name: str
    bus_type: str
    seat_type: str
    stops: List[str] = []
    seat_numbers: List[str] = []
    passenger_name: Optional[str] = None
    passenger_age: Optional[int] = None
    passenger_gender: Optional[str] = None
    passenger_mobile: Optional[str] = None
    passengers: List[PassengerSchema] = []
    
class PaymentSchema(BaseModel):
    card_number: str
    cvv: str
    expiry: str
    
class SearchResultSchema(BaseModel):
    schedule_id: int
    route_id: int
    bus_id: int
    from_city: str
    to_city: str
    departure_time: datetime
    duration: float
    price: float
    seats_available: int
    occupied_seats: List[str] = []
    bus_name: str
    bus_type: str
    seat_type: str
    stops: List[str] = []
    is_recurring: bool = False
    availability_message: str = ""
