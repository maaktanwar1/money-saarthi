from fastapi import APIRouter

router = APIRouter()


@router.get("/users")
async def list_users():
    """List all users (admin only)."""
    # TODO: Auth middleware to check SUPER_ADMIN_EMAIL
    return {"data": [], "count": 0, "message": "Admin panel coming soon"}


@router.put("/users/{user_id}")
async def update_user(user_id: str, updates: dict):
    """Update user role/status (admin only)."""
    return {"message": f"User {user_id} updated", "updates": updates}
