from sqlalchemy.orm import Session
from app.models.route import Route
from app.models.schedule import Schedule
from typing import List, Optional


def create_route(db: Session, route_data: dict, agent_id: int) -> Route:
    """Create a new route for the agent"""
    route = Route(**route_data, agent_id=agent_id)
    db.add(route)
    db.commit()
    db.refresh(route)
    return route


def get_route_by_id(db: Session, route_id: int, agent_id: int) -> Optional[Route]:
    """Get a specific route (only if it belongs to the agent)"""
    return db.query(Route).filter(
        Route.id == route_id,
        Route.agent_id == agent_id
    ).first()


def get_route_by_id_admin(db: Session, route_id: int) -> Optional[Route]:
    """Get a specific route (admin only)"""
    return db.query(Route).filter(Route.id == route_id).first()


def get_routes_by_agent(db: Session, agent_id: int) -> List[Route]:
    """Get all routes for an agent"""
    return db.query(Route).filter(Route.agent_id == agent_id).all()


def count_schedules_for_route(db: Session, route_id: int, agent_id: int) -> int:
    """Count schedules for a route belonging to the agent"""
    return db.query(Schedule).join(Route).filter(
        Route.id == route_id,
        Route.agent_id == agent_id
    ).count()


def count_schedules_for_route_admin(db: Session, route_id: int) -> int:
    """Count schedules for a route (admin only)"""
    return db.query(Schedule).filter(Schedule.route_id == route_id).count()


def get_all_routes(db: Session) -> List[Route]:
    """Get all routes (admin only)"""
    return db.query(Route).all()


def update_route(db: Session, route_id: int, agent_id: int, update_data: dict) -> Optional[Route]:
    """Update a route (only if it belongs to the agent)"""
    route = get_route_by_id(db, route_id, agent_id)
    if not route:
        return None
    
    for key, value in update_data.items():
        if value is not None:
            setattr(route, key, value)
    
    db.commit()
    db.refresh(route)
    return route


def delete_route(db: Session, route_id: int, agent_id: int) -> int:
    """Delete a route (only if it belongs to the agent and has no schedules)"""
    route = get_route_by_id(db, route_id, agent_id)
    if not route:
        return 1 # Not found
    
    # Check dependencies
    if count_schedules_for_route(db, route_id, agent_id) > 0:
        return 2 # Conflict
    
    db.delete(route)
    db.commit()
    return 0 # Success


def delete_route_admin(db: Session, route_id: int) -> int:
    """Delete a route (admin only)"""
    route = get_route_by_id_admin(db, route_id)
    if not route:
        return 1 # Not found
    
    # Check dependencies
    if count_schedules_for_route_admin(db, route_id) > 0:
        return 2 # Conflict
    
    db.delete(route)
    db.commit()
    return 0 # Success
