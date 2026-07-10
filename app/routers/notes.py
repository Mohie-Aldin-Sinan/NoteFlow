from fastapi import APIRouter, Depends, status, BackgroundTasks
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import NoteCreate, NoteResponse, NoteUpdate
from app.services import note_service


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
    db: Session = Depends(get_db)
):
    return note_service.create_note(db, note, background_tasks)


@router.get(
    "",
    response_model=list[NoteResponse]
)
def get_notes(
    db: Session = Depends(get_db)
):
    return note_service.get_notes(db)


@router.get(
    "/{item_id}",
    response_model=NoteResponse
)
def get_note(
    item_id: int,
    db: Session = Depends(get_db)
):
    return note_service.get_note(db, item_id)


@router.put(
    "/{item_id}",
    response_model=NoteResponse
)
def update_note(
    item_id: int,
    note: NoteUpdate,
    db: Session = Depends(get_db)
):
    return note_service.update_note(db, item_id, note)


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_note(
    item_id: int,
    db: Session = Depends(get_db)
):
    note_service.delete_note(db, item_id)