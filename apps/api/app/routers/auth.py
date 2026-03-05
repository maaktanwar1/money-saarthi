from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class GoogleAuthRequest(BaseModel):
    token: str


class AuthResponse(BaseModel):
    access_token: str
    user: dict


@router.post("/google", response_model=AuthResponse)
async def google_login(request: GoogleAuthRequest):
    """Exchange Google OAuth token for Money Saarthi JWT."""
    # TODO: Verify Google token, create/get user, return JWT
    return {
        "access_token": "mock-jwt-token",
        "user": {
            "id": "1",
            "email": "demo@moneysaarthi.in",
            "name": "Demo User",
            "tier": "free",
            "avatar": None,
        },
    }


@router.get("/me")
async def get_current_user():
    """Get current authenticated user."""
    # TODO: Decode JWT from Authorization header
    return {
        "id": "1",
        "email": "demo@moneysaarthi.in",
        "name": "Demo User",
        "tier": "free",
        "avatar": None,
        "tokens_remaining": 50,
    }


@router.post("/logout")
async def logout():
    """Logout current user (invalidate token)."""
    return {"message": "Logged out successfully"}
