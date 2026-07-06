from fastapi import FastAPI, HTTPException, status, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from database import Base, engine , get_db
from models import Note  
from schemas import NoteCreate,NoteResponse,NoteUpdate

Base.metadata.create_all(bind=engine)

app = FastAPI()

@app.get("/")
def health():
    return {"status": "running"}


@app.post(
    "/notes",
    response_model=NoteResponse,
    status_code=status.HTTP_201_CREATED
)
def create(note : NoteCreate, db : Session = Depends(get_db)):

    db_note = Note(**note.model_dump())

    db.add(db_note)
    db.commit()
    db.refresh(db_note)

    return db_note


@app.get("/notes", response_model=list[NoteResponse])
def retrieve(db : Session = Depends(get_db)):
    statement = select(Note)
    result = db.execute(statement)
    notes = result.scalars().all()
    
    return notes

@app.get("/notes/{item_id}", response_model=NoteResponse)
def single_retrievel(item_id : int, db : Session = Depends(get_db)):
    statement = select(Note).where(Note.id == item_id)
    result = db.execute(statement)
    note = result.scalars().first()

    if note is None:
        raise HTTPException(
            status_code=404,
            detail="Note not found"
        )
    return note


@app.put("/notes/{item_id}", response_model=NoteResponse)
def update(item_id : int, note : NoteUpdate, db : Session = Depends(get_db)):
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
        setattr(db_note, key , value)
    
    db.commit()
    db.refresh(db_note)

    return db_note



@app.delete(
    "/notes/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def remove(item_id: int, db : Session = Depends(get_db)):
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


