from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status, Depends
from bson import ObjectId

from app.database import users_collection
from app.schemas.user_schema import (
    SignupRequest, LoginRequest, GoogleLoginRequest, TokenResponse, UserOut,
)
from app.utils.auth_utils import (
    hash_password, verify_password, create_access_token, get_current_user,
)
from app.utils.google_auth import verify_google_token

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _user_to_out(user: dict) -> UserOut:
    return UserOut(
        id=str(user["_id"]),
        name=user["name"],
        email=user["email"],
        avatar=user.get("avatar"),
        authProvider=user.get("authProvider", "local"),
    )


@router.post("/signup", response_model=TokenResponse)
async def signup(payload: SignupRequest):
    existing = await users_collection.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_doc = {
        "name": payload.name,
        "email": payload.email,
        "passwordHash": hash_password(payload.password),
        "authProvider": "local",
        "avatar": None,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    result = await users_collection.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    token = create_access_token({"sub": str(result.inserted_id)})
    return TokenResponse(access_token=token, user=_user_to_out(user_doc))


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    user = await users_collection.find_one({"email": payload.email})
    if not user or user.get("authProvider") != "local":
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(payload.password, user["passwordHash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": str(user["_id"])})
    return TokenResponse(access_token=token, user=_user_to_out(user))


@router.post("/google", response_model=TokenResponse)
async def google_login(payload: GoogleLoginRequest):
    """One-click Google sign-in. Creates the user on first login."""
    profile = verify_google_token(payload.id_token)

    user = await users_collection.find_one({"email": profile["email"]})
    if not user:
        user_doc = {
            "name": profile["name"],
            "email": profile["email"],
            "passwordHash": None,
            "authProvider": "google",
            "avatar": profile.get("picture"),
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        result = await users_collection.insert_one(user_doc)
        user_doc["_id"] = result.inserted_id
        user = user_doc

    token = create_access_token({"sub": str(user["_id"])})
    return TokenResponse(access_token=token, user=_user_to_out(user))


@router.get("/me", response_model=UserOut)
async def me(current_user: dict = Depends(get_current_user)):
    return _user_to_out(current_user)
