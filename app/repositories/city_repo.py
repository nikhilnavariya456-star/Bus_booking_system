from sqlalchemy.orm import Session
from app.models.city import City
from app.models.route import Route
from typing import List, Optional


def create_city(db: Session, name: str) -> City:
    """Create a new city if it doesn't exist"""
    city = get_city_by_name(db, name)
    if city:
        return city
    
    city = City(name=name)
    db.add(city)
    db.commit()
    db.refresh(city)
    return city


def get_all_cities(db: Session) -> List[City]:
    """Get all cities"""
    return db.query(City).order_by(City.name).all()


def get_city_by_id(db: Session, city_id: int) -> Optional[City]:
    """Get a city by ID"""
    return db.query(City).filter(City.id == city_id).first()


def get_city_by_name(db: Session, name: str) -> Optional[City]:
    """Get a city by name"""
    return db.query(City).filter(City.name == name).first()


def count_routes_for_city(db: Session, city_name: str) -> int:
    """Count routes using this city (departure or arrival)"""
    return db.query(Route).filter(
        (Route.from_city == city_name) | (Route.to_city == city_name)
    ).count()


def delete_city(db: Session, city_id: int) -> int:
    """Delete a city (only if no routes use it)"""
    city = get_city_by_id(db, city_id)
    if not city:
        return 1 # Not found
    
    # Check dependencies
    if count_routes_for_city(db, city.name) > 0:
        return 2 # Conflict
    
    db.delete(city)
    db.commit()
    return 0 # Success
