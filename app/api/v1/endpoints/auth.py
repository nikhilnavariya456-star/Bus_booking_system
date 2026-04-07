from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.core.security import hash_password
from app.models.user import UserRole
from app.repositories.user_repo import create_user, get_all_agents, get_user_by_id, update_user

from app.db.session import get_db
from app.schemas.auth import (
    LocalSignupSchema,
    LocalLoginSchema,
    TokenResponseSchema,
    AgentResponseSchema
)
from app.services.auth_service import signup_user, login_user
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Auth"])


# =========================
# SIGNUP
# =========================
@router.post("/signup")
def signup(payload: LocalSignupSchema, db: Session = Depends(get_db)):
    return signup_user(
        db=db,
        username=payload.username,
        password=payload.password
    )


# =========================
# LOGIN
# =========================
@router.post("/login", response_model=TokenResponseSchema)
def login(payload: LocalLoginSchema, db: Session = Depends(get_db)):
    return login_user(
        db=db,
        username=payload.username,
        password=payload.password
    )


# =========================
# CURRENT USER (PROTECTED)
# =========================
@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "role": current_user.role.value
    }

# =========================
# ADMIN: CREATE AGENT
# =========================
@router.post("/admin/create-agent")
def create_agent(
    payload: LocalSignupSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 🔐 Only admin allowed
    if current_user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin can create agents"
        )

    # 🔍 Check if username already exists
    existing_user = db.query(User).filter(User.username == payload.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )

    hashed_password = hash_password(payload.password)

    user_data = {
        "username": payload.username,
        "password": hashed_password,
        "role": UserRole.agent,
        "is_active": True
    }

    user = create_user(db, user_data)

    return {
        "id": user.id,
        "username": user.username,
        "role": user.role.value,
        "is_active": user.is_active,
        "message": "Agent created successfully"
    }


# =========================
# ADMIN: GET ALL AGENTS
# =========================
@router.get("/admin/agents")
def get_agents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 🔐 Only admin allowed
    if current_user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin can view agents"
        )

    agents = get_all_agents(db)
    
    return {
        "agents": [
            {
                "id": agent.id,
                "username": agent.username,
                "role": agent.role.value,
                "is_active": agent.is_active,
                "created_at": agent.created_at.isoformat()
            }
            for agent in agents
        ]
    }


# =========================
# ADMIN: TOGGLE AGENT STATUS
# =========================
@router.patch("/admin/agents/{agent_id}/toggle-status")
def toggle_agent_status(
    agent_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 🔐 Only admin allowed
    if current_user.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin can toggle agent status"
        )

    # 🔍 Get agent
    agent = get_user_by_id(db, agent_id)
    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found"
        )

    # ✅ Check if user is actually an agent
    if agent.role != UserRole.agent:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is not an agent"
        )

    # 🔄 Toggle status
    agent.is_active = not agent.is_active
    updated_agent = update_user(db, agent, {"is_active": agent.is_active})

    return {
        "id": updated_agent.id,
        "username": updated_agent.username,
        "is_active": updated_agent.is_active,
        "message": f"Agent {'activated' if updated_agent.is_active else 'deactivated'} successfully"
    }