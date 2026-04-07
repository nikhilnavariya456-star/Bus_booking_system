from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.user import ScheduleSearchSchema, BookingCreateSchema, BookingResponseSchema, SearchResultSchema

from app.repositories import booking_repo

router = APIRouter(prefix="/user", tags=["User Endpoints"])

@router.post("/search", response_model=List[SearchResultSchema])
def search_schedules(
    payload: ScheduleSearchSchema,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Search for available schedules"""
    results = booking_repo.search_schedules(db, payload.from_city, payload.to_city, payload.date)
    return results

@router.post("/book", response_model=BookingResponseSchema)
def create_booking(
    payload: BookingCreateSchema,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Book a ticket on a schedule"""
    # dummy payment data is handled on frontend, so here we assume payment was successful
    booking, err = booking_repo.create_booking(
        db, 
        current_user.id, 
        payload.schedule_id, 
        payload.travel_date,
        payload.seat_numbers,
        passengers=[p.dict() for p in payload.passengers]
    )
    if err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err)
        
    # We refetch the single booking format by leveraging get_user_bookings
    bookings = booking_repo.get_user_bookings(db, current_user.id)
    # The newest one should be first since repository returns order_by desc
    if bookings:
        return bookings[0]
    raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to format response")

@router.get("/bookings", response_model=List[BookingResponseSchema])
def get_user_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's booking history"""
    return booking_repo.get_user_bookings(db, current_user.id)

@router.put("/bookings/{booking_id}/cancel")
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cancel a booking"""
    success, err = booking_repo.cancel_booking(db, current_user.id, booking_id)
    if err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err)
        
    return {"message": "Booking cancelled successfully"}
