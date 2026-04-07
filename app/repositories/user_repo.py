from sqlalchemy.orm import Session
from app.models.user import User, UserRole


# =========================
# GET USER BY ID
# =========================
def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()


# =========================
# GET USER BY USERNAME
# =========================
def get_user_by_username(db: Session, username: str):
    return db.query(User).filter(User.username == username).first()


# =========================
# GET ALL AGENTS
# =========================
def get_all_agents(db: Session):
    return db.query(User).filter(User.role == UserRole.agent).all()


# =========================
# CREATE USER
# =========================
def create_user(db: Session, user_data: dict):
    try:
        user = User(**user_data)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except Exception:
        db.rollback()
        raise


# =========================
# UPDATE USER
# =========================
def update_user(db: Session, user: User, data: dict):
    for key, value in data.items():
        setattr(user, key, value)

    db.commit()
    db.refresh(user)
    return user