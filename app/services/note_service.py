from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Note
from app.schemas import NoteCreate, NoteUpdate


def create_note(db: Session, note: NoteCreate):
    db_note = Note(**note.model_dump())

    db.add(db_note)
    db.commit()
    db.refresh(db_note)

    return db_note


def get_notes(db: Session):
    statement = select(Note)
    result = db.execute(statement)

    return result.scalars().all()


def get_note(db: Session, item_id: int):
    statement = select(Note).where(Note.id == item_id)
    result = db.execute(statement)
    db_note = result.scalars().first()

    if db_note is None:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    return db_note


def update_note(db: Session, item_id: int, note: NoteUpdate):
    statement = select(Note).where(Note.id == item_id)
    result = db.execute(statement)
    db_note = result.scalars().first()

    if db_note is None:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    update_data = note.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_note, key, value)

    db.commit()
    db.refresh(db_note)

    return db_note


def delete_note(db: Session, item_id: int):
    statement = select(Note).where(Note.id == item_id)
    result = db.execute(statement)
    db_note = result.scalars().first()

    if db_note is None:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    db.delete(db_note)
    db.commit()