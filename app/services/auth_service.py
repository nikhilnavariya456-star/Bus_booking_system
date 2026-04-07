from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.user import User, UserRole

from app.repositories.user_repo import (
    get_user_by_username,
    create_user
)

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)

# =========================
# SIGNUP SERVICE
# =========================
def signup_user(db: Session, username: str, password: str):

    # 🔍 Check if user exists
    existing_user = get_user_by_username(db, username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )

    try:
        # 🔐 Hash password
        hashed_password = hash_password(password)

        # 🔥 CHECK: Admin already exists or not
        admin_exists = db.query(User).filter(User.role == UserRole.admin).first()

        # 🔥 If no admin → first user becomes ADMIN
        if not admin_exists:
            role = UserRole.admin
        else:
            role = UserRole.user

        # 🧱 Create user
        user_data = {
            "username": username,
            "password": hashed_password,
            "role": role
        }

        user = create_user(db, user_data)

        return {
            "message": "User created successfully",
            "user_id": user.id,
            "role": user.role.value   # 🔥 return role
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error during creation: {str(e)}"
        )


# =========================
# LOGIN SERVICE
# =========================
def login_user(db: Session, username: str, password: str):

    # 🔍 Get user
    user = get_user_by_username(db, username)

    # ❗ SECURITY: don't reveal user existence
    if not user or not verify_password(password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password"
        )

    # 🔥 CHECK: If agent is deactivated
    if user.role == UserRole.agent and not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is deactivated. Contact admin."
        )

    # 🎟️ Generate JWT
    token = create_access_token({
        "user_id": user.id,
        "role": user.role.value
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role.value   # 🔥 Added role in response
    }