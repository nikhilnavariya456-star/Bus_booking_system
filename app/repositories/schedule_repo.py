from sqlalchemy.orm import Session
from app.models.schedule import Schedule
from app.models.route import Route
from app.models.bus import Bus
from app.models.booking import Booking
from typing import List, Optional
from datetime import datetime, time, date, timedelta


def create_schedule(db: Session, schedule_data: dict, agent_id: int) -> Optional[Schedule]:
    """Create a new schedule for the agent (verify route and bus belong to agent)"""
    # Verify route belongs to agent
    route = db.query(Route).filter(
        Route.id == schedule_data['route_id'],
        Route.agent_id == agent_id
    ).first()
    if not route:
        return None
    
    # Verify bus belongs to agent
    bus = db.query(Bus).filter(
        Bus.id == schedule_data['bus_id'],
        Bus.agent_id == agent_id
    ).first()
    if not bus:
        return None
    
    schedule = Schedule(**schedule_data)
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return schedule


def get_schedule_by_id(db: Session, schedule_id: int, agent_id: int) -> Optional[Schedule]:
    """Get a specific schedule (verify it belongs to agent)"""
    schedule = db.query(Schedule).filter(Schedule.id == schedule_id).first()
    if not schedule:
        return None
    
    # Verify the route belongs to the agent
    route = db.query(Route).filter(
        Route.id == schedule.route_id,
        Route.agent_id == agent_id
    ).first()
    
    if not route:
        return None
    
    return schedule


def count_bookings_for_schedule(db: Session, schedule_id: int) -> int:
    """Count bookings for a specific schedule"""
    return db.query(Booking).filter(Booking.schedule_id == schedule_id).count()


def get_schedules_by_agent(db: Session, agent_id: int) -> List[Schedule]:
    """Get all schedules for an agent's routes"""
    return db.query(Schedule).join(Route).filter(
        Route.agent_id == agent_id
    ).all()


def update_schedule(db: Session, schedule_id: int, agent_id: int, update_data: dict) -> Optional[Schedule]:
    """Update a schedule (verify it belongs to agent)"""
    schedule = get_schedule_by_id(db, schedule_id, agent_id)
    if not schedule:
        return None
    
    for key, value in update_data.items():
        if value is not None:
            setattr(schedule, key, value)
    
    db.commit()
    db.refresh(schedule)
    return schedule


def delete_schedule(db: Session, schedule_id: int, agent_id: int) -> int:
    """Delete a schedule (only if it belongs to the agent and has no bookings)"""
    schedule = get_schedule_by_id(db, schedule_id, agent_id)
    if not schedule:
        return 1 # Not found
    
    # Check dependencies
    if count_bookings_for_schedule(db, schedule_id) > 0:
        return 2 # Conflict
    
    db.delete(schedule)
    db.commit()
    return 0 # Success


def delete_all_agent_schedules(db: Session, agent_id: int) -> dict:
    """
    Bulk delete all schedules for an agent, skipping those with active bookings.
    Returns counts of deleted and skipped schedules.
    """
    # Get all schedule instances for this agent
    schedules = get_schedules_by_agent(db, agent_id)
    deleted_count = 0
    skipped_count = 0
    
    for s in schedules:
        # Check for bookings
        if count_bookings_for_schedule(db, s.id) == 0:
            db.delete(s)
            deleted_count += 1
        else:
            skipped_count += 1
            
    db.commit()
    return {"deleted": deleted_count, "skipped": skipped_count}
