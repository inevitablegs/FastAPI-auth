from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from database import user_collection
from auth import create_access_token
import httpx
import os

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")

router = APIRouter()

class GoogleAuthRequest(BaseModel):
    token: str  # Google ID token from frontend

@router.post("/auth/google")
async def google_auth(data: GoogleAuthRequest):
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://oauth2.googleapis.com/tokeninfo?id_token={data.token}"
        )
    if response.status_code != 200:
        raise HTTPException(status_code=400, detail="Invalid Google token")

    user_info = response.json()
    if user_info["aud"] != GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=400, detail="Invalid audience")

    email = user_info["email"]

    # Check if user exists in MongoDB
    user = user_collection.find_one({"email": email})
    if not user:
        # Register new user
        user_collection.insert_one({
            "email": email,
            "name": user_info.get("name", ""),
            "google_id": user_info["sub"],
            "profile_pic": user_info.get("picture", "")
        })

    # Create your own JWT
    token = create_access_token({"sub": email})
    return {
        "access_token": token,
        "token_type": "bearer",
        "email": email
    }
