from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.db.session import get_db
from app.repositories.city_repo import get_all_cities, get_city_by_name, create_city, delete_city, get_city_by_id
from app.core.dependencies import verify_admin
from app.models.user import User

router = APIRouter(prefix="/cities", tags=["City Master"])

class CityBase(BaseModel):
    name: str

class CityCreate(CityBase):
    pass

class CityResponse(CityBase):
    id: int
    state: str
    created_at: datetime
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[CityResponse])
def read_cities(db: Session = Depends(get_db)):
    """Get all registered cities"""
    return get_all_cities(db)

@router.post("/", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_city_endpoint(
    payload: CityCreate, 
    db: Session = Depends(get_db),
    admin: User = Depends(verify_admin)
):
    """Register a new city (Admin only)"""
    # Check if exists
    existing = get_city_by_name(db, payload.name)
    if existing:
        raise HTTPException(status_code=400, detail="City already exists")
    
    city = create_city(db, payload.name)
    return {"success": True, "data": CityResponse.from_orm(city).dict()}

@router.delete("/{city_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_city_endpoint(
    city_id: int,
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Delete a city (admin only)"""
    res = delete_city(db, city_id)
    if res == 1:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="City not found"
        )
    if res == 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete city: It is currently used in active routes. Remove routes first."
        )
    return None
