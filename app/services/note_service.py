from fastapi import HTTPException, BackgroundTasks
from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from app.models import Note, User
from app.schemas import NoteCreate, NoteUpdate
from app.logger import logger
from app.services.background_tasks import note_created_log


def create_note(db: Session, note: NoteCreate, background_tasks: BackgroundTasks, current_user: User):
    db_note = Note(**note.model_dump(), owner_id=current_user.id)

    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    background_tasks.add_task(
        note_created_log,
        db_note.id
    )
    logger.info(f"Created note with id={db_note.id}")

    return db_note


def get_notes(
    db: Session,
    current_user: User,
    search: str | None,
    skip: int,
    limit: int,
):
    query = (
        select(Note)
        .where(Note.owner_id == current_user.id)
    )

    if search:
        query = query.where(
            or_(
                Note.title.ilike(f"%{search}%"),
                Note.content.ilike(f"%{search}%"),
            )
        )

    total = db.scalar(
        select(func.count())
        .select_from(query.subquery())
    ) or 0

    notes = (
        db.execute(
            query
            .order_by(Note.id.desc())
            .offset(skip)
            .limit(limit)
        )
        .scalars()
        .all()
    )

    logger.info("Retrieved filtered notes")

    return {
        "items": notes,
        "total": total,
        "skip": skip,
        "limit": limit,
    }

def get_note(db: Session, item_id: int, current_user: User):
    statement = select(Note).where(Note.id == item_id, Note.owner_id == current_user.id)
    result = db.execute(statement)
    db_note = result.scalars().first()


    if db_note is None:
        logger.warning(f"Note {item_id} not found")
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )
    
    logger.info(f"Retrieved note {item_id}")

    return db_note


def update_note(db: Session, item_id: int, note: NoteUpdate, current_user: User):
    statement = select(Note).where(Note.id == item_id, Note.owner_id == current_user.id)
    result = db.execute(statement)
    db_note = result.scalars().first()

    if db_note is None:
        logger.warning(f"Note {item_id} not found")
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    update_data = note.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(db_note, key, value)

    db.commit()
    db.refresh(db_note)
    logger.info(f"Updated note {item_id}")

    return db_note


def delete_note(db: Session, item_id: int, current_user: User):
    statement = select(Note).where(Note.id == item_id, Note.owner_id == current_user.id)
    result = db.execute(statement)
    db_note = result.scalars().first()

    if db_note is None:
        logger.warning(f"Note {item_id} not found")
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )

    db.delete(db_note)
    db.commit()
    logger.info(f"Deleted note with id={item_id}")