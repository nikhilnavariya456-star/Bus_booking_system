from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.booking import Booking, BookingStatus
from app.models.schedule import Schedule
from app.models.route import Route
from app.models.bus import Bus
from app.models.user import User
from datetime import datetime

def search_schedules(db: Session, from_city: str, to_city: str, travel_date: str = None):
    # Base query joining Schedule, Route, Bus
    query = db.query(Schedule, Route, Bus).join(Route, Schedule.route_id == Route.id).join(Bus, Schedule.bus_id == Bus.id)
    
    query = query.filter(Schedule.is_active == True, Route.is_active == True)
    
    if from_city:
        query = query.filter(Route.from_city.ilike(f"%{from_city}%"))
    if to_city:
        query = query.filter(Route.to_city.ilike(f"%{to_city}%"))
        
    results = query.all()
    
    # Process Filter logic in Python to handle virtual "Recurring Rules"
    out = []
    
    target_date = None
    target_day = None
    if travel_date:
        try:
            dt = datetime.strptime(travel_date, "%Y-%m-%d")
            target_date = dt.date()
            target_day = dt.strftime("%a") # "Mon", "Tue", etc.
        except: pass

    for sched, route, bus in results:
        is_match = False
        message = ""
        
        if not target_date:
            # If no date selected, just show all
            is_match = True
        elif not sched.is_recurring:
            # Single Instance matching exact date
            if sched.departure_time.date() == target_date:
                is_match = True
                message = "The bus is available today"
            else:
                message = "The bus is not available today"
        else:
            # Recurring Rule matching
            from app.utils.schedule import is_bus_available
            if is_bus_available(sched, target_date):
                is_match = True
                message = "The bus is available today"
            else:
                message = "The bus is not available today"

        if is_match:
            # Calculate seats dynamically based on travel_date
            # Real seats_available = Bus.capacity - Sum(Bookings on target_date)
            occupied_seats = []
            if target_date:
                bookings = db.query(Booking).filter(
                    Booking.schedule_id == sched.id,
                    Booking.travel_date == target_date,
                    Booking.status != BookingStatus.cancelled
                ).all()
                for b in bookings:
                    occupied_seats.extend(b.seat_numbers or [])
            
            avail = bus.capacity - len(occupied_seats)

            out.append({
                "schedule_id": sched.id,
                "route_id": route.id,
                "bus_id": bus.id,
                "from_city": route.from_city,
                "to_city": route.to_city,
                "departure_time": sched.departure_time,
                "duration": sched.duration,
                "price": route.price,
                "seats_available": avail,
                "occupied_seats": occupied_seats,
                "bus_name": bus.name,
                "bus_type": bus.bus_type,
                "seat_type": bus.seat_type,
                "stops": route.stops or [],
                "is_recurring": sched.is_recurring,
                "availability_message": message
            })
            
    return out

def create_booking(db: Session, user_id: int, schedule_id: int, travel_date: str, seat_numbers: list[str],
                   passengers: list[dict] = None):
    # Retrieve schedule
    schedule = db.query(Schedule).filter(Schedule.id == schedule_id).first()
    if not schedule or not schedule.is_active:
        return None, "Schedule is invalid or inactive"
    
    try:
        t_date = datetime.strptime(travel_date, "%Y-%m-%d").date()
    except:
        return None, "Invalid travel date format (expected YYYY-MM-DD)"

    # Verify if schedule runs on this date
    weekday = t_date.strftime("%a")
    if schedule.is_recurring:
        if t_date < schedule.start_date or weekday not in (schedule.recurring_days or []):
            return None, "Bus does not run on this specific date"
    else:
        if schedule.departure_time.date() != t_date:
            return None, "Bus does not run on this specific date"

    bus = db.query(Bus).filter(Bus.id == schedule.bus_id).first()
    route = db.query(Route).filter(Route.id == schedule.route_id).first()
    
    seats_requested = len(seat_numbers)
    if seats_requested == 0:
        return None, "At least one seat must be selected"
        
    # Check occupied seats specifically for THIS travel_date
    current_bookings = db.query(Booking).filter(
        Booking.schedule_id == schedule_id,
        Booking.travel_date == t_date,
        Booking.status != BookingStatus.cancelled
    ).all()
    
    occupied_on_date = []
    for b in current_bookings:
        occupied_on_date.extend(b.seat_numbers or [])
        
    for seat in seat_numbers:
        if seat in occupied_on_date:
            return None, f"Seat {seat} is already booked for this date"
            
    if (bus.capacity - len(occupied_on_date)) < seats_requested:
        return None, "Not enough seats available"
        
    total = seats_requested * route.price
    
    # Primary passenger fallback (use first one in list)
    p1 = passengers[0] if passengers and len(passengers) > 0 else {}

    # Add booking
    booking = Booking(
        user_id=user_id,
        schedule_id=schedule_id,
        travel_date=t_date,
        seats_booked=seats_requested,
        seat_numbers=seat_numbers,
        total_price=total,
        passengers=passengers,
        passenger_name=p1.get('name'),
        passenger_age=p1.get('age'),
        passenger_gender=p1.get('gender'),
        passenger_mobile=p1.get('mobile'),
        status=BookingStatus.completed
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    
    return booking, None


def get_user_bookings(db: Session, user_id: int):
    results = db.query(Booking, Schedule, Route, Bus)\
        .join(Schedule, Booking.schedule_id == Schedule.id)\
        .join(Route, Schedule.route_id == Route.id)\
        .join(Bus, Schedule.bus_id == Bus.id)\
        .filter(Booking.user_id == user_id)\
        .order_by(Booking.created_at.desc()).all()
        
    out = []
    for b, s, r, bus in results:
        out.append({
            "booking_id": b.id,
            "schedule_id": s.id,
            "seats_booked": b.seats_booked,
            "total_price": b.total_price,
            "status": b.status,
            "booking_date": b.created_at,
            "travel_date": b.travel_date,
            "seat_numbers": b.seat_numbers or [],
            "from_city": r.from_city,
            "to_city": r.to_city,
            "departure_time": s.departure_time,
            "duration": s.duration,
            "bus_id": bus.id,
            "bus_name": bus.name,
            "bus_type": bus.bus_type,
            "seat_type": bus.seat_type,
            "stops": r.stops or [],
            "passenger_name": b.passenger_name,
            "passenger_age": b.passenger_age,
            "passenger_gender": b.passenger_gender,
            "passenger_mobile": b.passenger_mobile,
            "passengers": b.passengers or []
        })
    return out

def cancel_booking(db: Session, user_id: int, booking_id: int):
    booking = db.query(Booking).filter(Booking.id == booking_id, Booking.user_id == user_id).first()
    if not booking:
        return False, "Booking not found"
        
    if booking.status == BookingStatus.cancelled:
        return False, "Already cancelled"
        
    booking.status = BookingStatus.cancelled
    db.commit()
    return True, None

def get_agent_bookings(db: Session, agent_id: int):
    results = db.query(Booking, Schedule, Route, Bus, User)\
        .join(Schedule, Booking.schedule_id == Schedule.id)\
        .join(Route, Schedule.route_id == Route.id)\
        .join(Bus, Schedule.bus_id == Bus.id)\
        .join(User, Booking.user_id == User.id)\
        .filter(Route.agent_id == agent_id)\
        .order_by(Booking.created_at.desc()).all()
        
    out = []
    for b, s, r, bus, u in results:
        out.append({
            "booking_id": b.id,
            "user_id": b.user_id,
            "booker_username": u.username,
            "booker_email": u.email,
            "schedule_id": s.id,
            "seats_booked": b.seats_booked,
            "total_price": b.total_price,
            "status": b.status,
            "booking_date": b.created_at,
            "seat_numbers": b.seat_numbers or [],
            "from_city": r.from_city,
            "to_city": r.to_city,
            "departure_time": s.departure_time,
            "duration": s.duration,
            "bus_id": bus.id,
            "bus_name": bus.name,
            "bus_type": bus.bus_type,
            "seat_type": bus.seat_type,
            "stops": r.stops or [],
            "passenger_name": b.passenger_name,
            "passenger_age": b.passenger_age,
            "passenger_gender": b.passenger_gender,
            "passenger_mobile": b.passenger_mobile,
            "passengers": b.passengers or []
        })
    return out