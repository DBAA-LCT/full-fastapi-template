import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException

from app import crud
from app.api.deps import CurrentUser, SessionDep, get_current_active_superuser
from app.models import Message, ProfileCreate, ProfilePublic, ProfileUpdate

router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("/me", response_model=ProfilePublic)
def read_profile_me(
    session: SessionDep, current_user: CurrentUser
) -> Any:
    """
    Get current user's profile.
    """
    profile = crud.get_profile_by_user_id(session=session, user_id=current_user.id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("/me", response_model=ProfilePublic)
def update_profile_me(
    session: SessionDep, current_user: CurrentUser, profile_in: ProfileUpdate
) -> Any:
    """
    Update current user's profile.
    """
    profile = crud.get_profile_by_user_id(session=session, user_id=current_user.id)
    if not profile:
        # If profile doesn't exist yet, create one
        create_in = ProfileCreate(**profile_in.model_dump(exclude_unset=True))
        return crud.create_profile(session=session, profile_in=create_in, user_id=current_user.id)
    return crud.update_profile(session=session, db_profile=profile, profile_in=profile_in)


@router.get("/{user_id}", response_model=ProfilePublic)
def read_profile(session: SessionDep, user_id: uuid.UUID) -> Any:
    """
    Get a user's public profile.
    """
    profile = crud.get_profile_by_user_id(session=session, user_id=user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.post(
    "/",
    dependencies=[Depends(get_current_active_superuser)],
    response_model=ProfilePublic,
)
def create_profile_admin(
    session: SessionDep, user_id: uuid.UUID, profile_in: ProfileCreate
) -> Any:
    """
    Admin: create a profile for any user.
    """
    existing = crud.get_profile_by_user_id(session=session, user_id=user_id)
    if existing:
        raise HTTPException(status_code=400, detail="Profile already exists for this user")
    return crud.create_profile(session=session, profile_in=profile_in, user_id=user_id)
