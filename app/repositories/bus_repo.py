from sqlalchemy.orm import Session
from app.models.bus import Bus
from app.models.schedule import Schedule
from typing import List, Optional


def create_bus(db: Session, bus_data: dict, agent_id: int) -> Bus:
    """Create a new bus for the agent"""
    bus = Bus(**bus_data, agent_id=agent_id)
    db.add(bus)
    db.commit()
    db.refresh(bus)
    return bus


def get_bus_by_id(db: Session, bus_id: int, agent_id: int) -> Optional[Bus]:
    """Get a specific bus (only if it belongs to the agent)"""
    return db.query(Bus).filter(
        Bus.id == bus_id,
        Bus.agent_id == agent_id
    ).first()


def get_bus_by_id_admin(db: Session, bus_id: int) -> Optional[Bus]:
    """Get a specific bus (admin only)"""
    return db.query(Bus).filter(Bus.id == bus_id).first()


def get_buses_by_agent(db: Session, agent_id: int) -> List[Bus]:
    """Get all buses for an agent"""
    return db.query(Bus).filter(Bus.agent_id == agent_id).all()


def count_schedules_for_bus(db: Session, bus_id: int, agent_id: int) -> int:
    """Count schedules for a bus belonging to the agent"""
    return db.query(Schedule).join(Bus).filter(
        Bus.id == bus_id,
        Bus.agent_id == agent_id
    ).count()


def count_schedules_for_bus_admin(db: Session, bus_id: int) -> int:
    """Count schedules for a bus (admin only)"""
    return db.query(Schedule).filter(Schedule.bus_id == bus_id).count()


def get_all_buses(db: Session) -> List[Bus]:
    """Get all buses (admin only)"""
    return db.query(Bus).all()


def update_bus(db: Session, bus_id: int, agent_id: int, update_data: dict) -> Optional[Bus]:
    """Update a bus (only if it belongs to the agent)"""
    bus = get_bus_by_id(db, bus_id, agent_id)
    if not bus:
        return None
    
    for key, value in update_data.items():
        if value is not None:
            setattr(bus, key, value)
    
    db.commit()
    db.refresh(bus)
    return bus


def delete_bus(db: Session, bus_id: int, agent_id: int) -> int:
    """Delete a bus (only if it belongs to the agent and has no schedules)"""
    bus = get_bus_by_id(db, bus_id, agent_id)
    if not bus:
        return 1 # Not found
    
    # Check dependencies
    if count_schedules_for_bus(db, bus_id, agent_id) > 0:
        return 2 # Conflict
    
    db.delete(bus)
    db.commit()
    return 0 # Success


def delete_bus_admin(db: Session, bus_id: int) -> int:
    """Delete a bus (admin only)"""
    bus = get_bus_by_id_admin(db, bus_id)
    if not bus:
        return 1 # Not found
    
    # Check dependencies
    if count_schedules_for_bus_admin(db, bus_id) > 0:
        return 2 # Conflict
    
    db.delete(bus)
    db.commit()
    return 0 # Success
