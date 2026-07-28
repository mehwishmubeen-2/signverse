# backend/app/VideoCall/router.py

import os
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel
from livekit.api import AccessToken, VideoGrants

from app.db.supabase import supabase  # same import your auth.py uses

# ── Router ────────────────────────────────────────────────────────────────────
router = APIRouter(prefix="/meetings", tags=["video-call"])

# ── LiveKit credentials from .env ─────────────────────────────────────────────
LIVEKIT_API_KEY    = os.getenv("LIVEKIT_API_KEY")
LIVEKIT_API_SECRET = os.getenv("LIVEKIT_API_SECRET")
LIVEKIT_URL        = os.getenv("LIVEKIT_URL")


# ── Auth dependency (matches your existing pattern in auth.py) ────────────────
# Reusable: extracts Bearer token → validates with Supabase → returns user object

def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Missing or invalid Authorization header"
        )
    token = authorization.replace("Bearer ", "")
    try:
        user_response = supabase.auth.get_user(token)
        if not user_response.user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return user_response.user   # has .id and .email just like your auth.py
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))


# ── Response models ───────────────────────────────────────────────────────────

class CreateMeetingResponse(BaseModel):
    room_id: str

class TokenResponse(BaseModel):
    token: str
    url: str


# ── POST /meetings/create ─────────────────────────────────────────────────────
# Generates a new room ID. Call this from the "Start Meeting" button.

import random, string

def _generate_room_id() -> str:
    """Generate a readable Google-Meet-style code: abc-defg-hij"""
    pool = string.ascii_lowercase
    parts = [
        ''.join(random.choices(pool, k=3)),
        ''.join(random.choices(pool, k=4)),
        ''.join(random.choices(pool, k=3)),
    ]
    return '-'.join(parts)

@router.post("/create", response_model=CreateMeetingResponse)
def create_meeting(user=Depends(get_current_user)):
    room_id = _generate_room_id()   # e.g. "abc-defg-hij"

    # Optional: persist to Supabase meetings table
    # supabase.table("meetings").insert({
    #     "room_id": room_id,
    #     "host_id": str(user.id),
    # }).execute()

    return CreateMeetingResponse(room_id=room_id)


# ── POST /meetings/{room_id}/token ────────────────────────────────────────────
# Mints a LiveKit JWT for the authenticated user to join the room.
# Frontend calls this right before connecting to LiveKit.

@router.post("/{room_id}/token", response_model=TokenResponse)
def get_room_token(room_id: str, user=Depends(get_current_user)):
    if not LIVEKIT_API_KEY or not LIVEKIT_API_SECRET or not LIVEKIT_URL:
        raise HTTPException(
            status_code=500,
            detail="LiveKit not configured. Add LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL to .env"
        )
    try:
        # Append a short random suffix so the same account can join from
        # multiple browser windows simultaneously (useful for local testing).
        session_suffix = uuid.uuid4().hex[:6]
        participant_identity = f"{user.id}#{session_suffix}"
        display_name = user.email or str(user.id)

        token = (
            AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
            .with_identity(participant_identity)
            .with_name(display_name)  # display name in call
            .with_grants(VideoGrants(
                room_join=True,
                room=room_id,
                can_publish=True,
                can_subscribe=True,
            ))
        )
        return TokenResponse(token=token.to_jwt(), url=LIVEKIT_URL)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Token generation failed: {str(e)}")


# ── POST /meetings/{room_id}/join ─────────────────────────────────────────────
# For joining via a shared link. Same as /token but separate endpoint
# so you can add password checks or invite validation later.

@router.post("/{room_id}/join", response_model=TokenResponse)
def join_meeting(room_id: str, user=Depends(get_current_user)):
    return get_room_token(room_id, user)