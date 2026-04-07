from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import timedelta

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.master import MasterOption
from app.schemas.agent import (
    RouteCreateSchema,
    RouteUpdateSchema,
    RouteResponseSchema,
    BusCreateSchema,
    BusUpdateSchema,
    BusResponseSchema,
    ScheduleCreateSchema,
    ScheduleUpdateSchema,
    ScheduleResponseSchema,
)
from app.repositories import route_repo, bus_repo, schedule_repo, user_repo, booking_repo

router = APIRouter(prefix="/agent", tags=["Agent Management"])


# =========================
# SCHEMAS FOR ADMIN ENDPOINTS
# =========================
class AgentCreateRequest(BaseModel):
    """Schema for creating a new agent"""
    username: str
    password: str

    class Config:
        json_schema_extra = {
            "example": {
                "username": "agent_john",
                "password": "secure_password_123"
            }
        }


class AgentStatusUpdate(BaseModel):
    """Schema for updating agent status"""
    is_active: bool

    class Config:
        json_schema_extra = {
            "example": {"is_active": True}
        }


class AgentResponse(BaseModel):
    """Response schema for agent"""
    id: int
    username: str
    is_active: bool
    role: str

    class Config:
        from_attributes = True


# =========================
# HELPER: Check if user is admin
# =========================
def verify_admin(current_user: User = Depends(get_current_user)) -> User:
    """Verify that current user is an admin"""
    if current_user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can access this resource"
        )
    return current_user


# =========================
# HELPER: Check if user is agent
# =========================
def verify_agent(current_user: User = Depends(get_current_user)) -> User:
    """Verify that current user is an agent"""
    if current_user.role != UserRole.agent:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can access this resource"
        )
    return current_user


# =========================
# ADMIN ENDPOINTS: AGENT MANAGEMENT
# =========================

@router.get("/", response_model=list[AgentResponse])
def get_all_agents(
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Get all agents (admin only)"""
    agents = user_repo.get_all_agents(db)
    return agents


@router.post("/", response_model=AgentResponse, status_code=status.HTTP_201_CREATED)
def create_agent(
    payload: AgentCreateRequest,
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Create a new agent (admin only)"""
    # Check if username already exists
    existing_user = user_repo.get_user_by_username(db, payload.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )
    
    # Create agent with hashed password
    user_data = {
        "username": payload.username,
        "password": hash_password(payload.password),
        "role": UserRole.agent,
        "is_active": True
    }
    agent = user_repo.create_user(db, user_data)
    return agent


@router.put("/{agent_id}/status", response_model=dict)
def update_agent_status(
    agent_id: int,
    payload: AgentStatusUpdate,
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Update agent active/inactive status (admin only)"""
    # Get agent
    agent = user_repo.get_user_by_id(db, agent_id)
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found"
        )
    
    # Verify it's actually an agent
    if agent.role != UserRole.agent:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not an agent"
        )
    
    # Update status
    agent = user_repo.update_user(db, agent, {"is_active": payload.is_active})
    return {
        "message": "Agent status updated",
        "is_active": agent.is_active
    }


# =========================
# ADMIN ENDPOINTS: MASTER DATA (Global view)
# =========================

@router.get("/admin-routes", response_model=list[RouteResponseSchema])
def get_all_routes_for_admin(
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Get all routes in the system (admin only)"""
    routes = route_repo.get_all_routes(db)
    return routes


@router.get("/admin-buses", response_model=list[BusResponseSchema])
def get_all_buses_for_admin(
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Get all buses in the system (admin only)"""
    buses = bus_repo.get_all_buses(db)
    return buses


@router.delete("/admin-routes/{route_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_route_admin_endpoint(
    route_id: int,
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Delete a route (admin only)"""
    res = route_repo.delete_route_admin(db, route_id)
    if res == 1:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found"
        )
    if res == 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete route: It has associated schedules. Delete schedules first."
        )
    return None


@router.delete("/admin-buses/{bus_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bus_admin_endpoint(
    bus_id: int,
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Delete a bus (admin only)"""
    res = bus_repo.delete_bus_admin(db, bus_id)
    if res == 1:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bus not found"
        )
    if res == 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete bus: It has associated schedules. Delete schedules first."
        )
    return None


# =========================
# SYSTEM CONFIGURATION: MASTER OPTIONS
# =========================

class MasterOptionCreate(BaseModel):
    category: str
    value: str
    label: str | None = None

class MasterOptionResponse(BaseModel):
    id: int
    category: str
    value: str
    label: str | None
    
    class Config:
        from_attributes = True

@router.get("/master-config", response_model=list[MasterOptionResponse])
def get_master_config(
    db: Session = Depends(get_db)
):
    """Get all master data configuration options"""
    return db.query(MasterOption).all()


@router.post("/master-config", response_model=MasterOptionResponse, status_code=status.HTTP_201_CREATED)
def add_master_option(
    payload: MasterOptionCreate,
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Add a new master data option (admin only)"""
    option = MasterOption(**payload.dict())
    db.add(option)
    db.commit()
    db.refresh(option)
    return option


@router.delete("/master-config/{option_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_master_option(
    option_id: int,
    admin: User = Depends(verify_admin),
    db: Session = Depends(get_db)
):
    """Delete a master data option (admin only)"""
    option = db.query(MasterOption).filter(MasterOption.id == option_id).first()
    if not option:
        raise HTTPException(status_code=404, detail="Option not found")
    db.delete(option)
    db.commit()
    return None


# =========================
# ROUTE ENDPOINTS
# =========================

@router.post("/routes", response_model=RouteResponseSchema, status_code=status.HTTP_201_CREATED)
def create_route(
    payload: RouteCreateSchema,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Create a new route"""
    route_data = payload.dict()
    route = route_repo.create_route(db, route_data, agent.id)
    return route


@router.get("/routes", response_model=list[RouteResponseSchema])
def get_routes(
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Get all routes for the agent"""
    routes = route_repo.get_routes_by_agent(db, agent.id)
    return routes


@router.get("/routes/{route_id}", response_model=RouteResponseSchema)
def get_route(
    route_id: int,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Get a specific route"""
    route = route_repo.get_route_by_id(db, route_id, agent.id)
    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found"
        )
    return route


@router.put("/routes/{route_id}", response_model=RouteResponseSchema)
def update_route(
    route_id: int,
    payload: RouteUpdateSchema,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Update a route"""
    update_data = {k: v for k, v in payload.dict().items() if v is not None}
    route = route_repo.update_route(db, route_id, agent.id, update_data)
    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found"
        )
    return route


@router.delete("/routes/{route_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_route(
    route_id: int,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Delete a route"""
    res = route_repo.delete_route(db, route_id, agent.id)
    if res == 1:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Route not found"
        )
    if res == 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete route: It has associated schedules. Delete schedules first."
        )
    return None


# =========================
# BUS ENDPOINTS
# =========================

@router.post("/buses", response_model=BusResponseSchema, status_code=status.HTTP_201_CREATED)
def create_bus(
    payload: BusCreateSchema,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Create a new bus"""
    bus_data = payload.dict()
    bus = bus_repo.create_bus(db, bus_data, agent.id)
    return bus


@router.get("/buses", response_model=list[BusResponseSchema])
def get_buses(
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Get all buses for the agent"""
    buses = bus_repo.get_buses_by_agent(db, agent.id)
    return buses


@router.get("/buses/{bus_id}", response_model=BusResponseSchema)
def get_bus(
    bus_id: int,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Get a specific bus"""
    bus = bus_repo.get_bus_by_id(db, bus_id, agent.id)
    if not bus:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bus not found"
        )
    return bus


@router.put("/buses/{bus_id}", response_model=BusResponseSchema)
def update_bus(
    bus_id: int,
    payload: BusUpdateSchema,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Update a bus"""
    update_data = {k: v for k, v in payload.dict().items() if v is not None}
    bus = bus_repo.update_bus(db, bus_id, agent.id, update_data)
    if not bus:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bus not found"
        )
    return bus


@router.delete("/buses/{bus_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bus(
    bus_id: int,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Delete a bus"""
    res = bus_repo.delete_bus(db, bus_id, agent.id)
    if res == 1:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bus not found"
        )
    if res == 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete bus: It has associated schedules. Delete schedules first."
        )
    return None


# =========================
# SCHEDULE ENDPOINTS
# =========================

@router.post("/schedules", response_model=ScheduleResponseSchema, status_code=status.HTTP_201_CREATED)
def create_schedule(
    payload: ScheduleCreateSchema,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Create a new schedule (supports single or virtual recurring rule)"""
    schedule_data = payload.dict()
    
    schedule = schedule_repo.create_schedule(db, schedule_data, agent.id)
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid route or bus ID"
        )
    return schedule


@router.get("/schedules", response_model=list[ScheduleResponseSchema])
def get_schedules(
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Get all schedules for the agent"""
    schedules = schedule_repo.get_schedules_by_agent(db, agent.id)
    return schedules


@router.get("/schedules/{schedule_id}", response_model=ScheduleResponseSchema)
def get_schedule(
    schedule_id: int,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Get a specific schedule"""
    schedule = schedule_repo.get_schedule_by_id(db, schedule_id, agent.id)
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found"
        )
    return schedule


@router.put("/schedules/{schedule_id}", response_model=ScheduleResponseSchema)
def update_schedule(
    schedule_id: int,
    payload: ScheduleUpdateSchema,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Update a schedule"""
    update_data = {k: v for k, v in payload.dict().items() if v is not None}
    schedule = schedule_repo.update_schedule(db, schedule_id, agent.id, update_data)
    if not schedule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found"
        )
    return schedule


@router.delete("/schedules/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule(
    schedule_id: int,
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Delete a schedule"""
    res = schedule_repo.delete_schedule(db, schedule_id, agent.id)
    if res == 1:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Schedule not found"
        )
    if res == 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete schedule: It already has active bookings. Cancel bookings first."
        )
    return None


@router.post("/schedules/bulk-delete", status_code=status.HTTP_200_OK)
def delete_bulk_schedules(
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Delete all schedules without active bookings"""
    results = schedule_repo.delete_all_agent_schedules(db, agent.id)
    return {
        "message": "Bulk deletion complete",
        "deleted_count": results["deleted"],
        "skipped_count": results["skipped"]
    }

# =========================
# BOOKING ENDPOINTS
# =========================

@router.get("/bookings", response_model=list[dict])
def get_bookings(
    agent: User = Depends(verify_agent),
    db: Session = Depends(get_db)
):
    """Get all bookings for the agent's scheduled routes"""
    bookings = booking_repo.get_agent_bookings(db, agent.id)
    return bookings

