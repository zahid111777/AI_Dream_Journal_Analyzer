from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from models.user import User
from models.dream import DreamEntry
from services.auth_service import require_role

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/stats")
def admin_stats(
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    total_users = db.query(func.count(User.id)).scalar()
    total_dreams = db.query(func.count(DreamEntry.id)).scalar()
    avg_dreams_per_user = total_dreams / max(total_users, 1)

    most_common_type = (
        db.query(DreamEntry.dream_type, func.count(DreamEntry.id).label("count"))
        .group_by(DreamEntry.dream_type)
        .order_by(func.count(DreamEntry.id).desc())
        .first()
    )

    return {
        "total_users": total_users,
        "total_dreams": total_dreams,
        "avg_dreams_per_user": round(avg_dreams_per_user, 1),
        "most_common_type": most_common_type[0] if most_common_type else None,
    }


@router.get("/users")
def admin_users(
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role,
            "is_active": u.is_active,
            "streak_count": u.streak_count,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "dream_count": len(u.dreams),
        }
        for u in users
    ]


@router.put("/users/{user_id}/deactivate")
def deactivate_user(
    user_id: int,
    current_user: User = Depends(require_role("admin")),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if user.id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot deactivate yourself")

    user.is_active = False
    db.commit()
    return {"message": f"User {user.email} deactivated"}
