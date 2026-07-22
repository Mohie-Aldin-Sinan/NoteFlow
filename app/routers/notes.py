from fastapi import APIRouter, Depends, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Annotated
from fastapi import Query

from app.database import get_db
from app.schemas import NoteCreate, NoteResponse, NoteUpdate, PaginatedNotesResponse
from app.services import note_service
from app.dependencies import get_current_user
from app.models.user import User


router = APIRouter(
    prefix="/notes",
    tags=["Notes"]
)


@router.post(
    "",
    response_model=NoteResponse,
    status_code=status.HTTP_201_CREATED
)
def create_note(
    note: NoteCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return note_service.create_note(db, note, background_tasks, current_user)


@router.get(
    "",
    response_model=PaginatedNotesResponse
)
def get_notes(
    search: Annotated[str | None, Query()] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return note_service.get_notes(
        db,
        current_user,
        search,
        skip,
        limit,
    )

@router.get(
    "/{item_id}",
    response_model=NoteResponse
)
def get_note(
    item_id: int,
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return note_service.get_note(db, item_id, current_user)


@router.put(
    "/{item_id}",
    response_model=NoteResponse
)
def update_note(
    item_id: int,
    note: NoteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return note_service.update_note(db, item_id, note, current_user)


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_note(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    note_service.delete_note(db, item_id, current_user)