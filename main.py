from fastapi import FastAPI, HTTPException, status, Depends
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
    "/create",
    response_model=NoteResponse,
    status_code=status.HTTP_201_CREATED
)
def create(note : NoteCreate, db : Session = Depends(get_db)):

    db_note = Note(**note.model_dump())

    db.add(db_note)
    db.commit()
    db.refresh(db_note)

    return db_note


@app.get("/Retrieve/{item_id}", response_model=NoteOut)
def retrieve(item_id: int):
    for item in items:
        if item["ID"] == item_id:
            return item

    raise HTTPException(
        status_code=404,
        detail="Note not found"
    )


@app.put("/update/{item_id}", response_model=list[NoteOut])
def update(note: Note, item_id: int):
    for i, item in enumerate(items):
        if item["ID"] == item_id:
            items[i] = {
                "ID": item_id,
                "Title": note.Title,
                "Content": note.Content,
            }
            return items

    raise HTTPException(
        status_code=404,
        detail="Note not found"
    )


@app.delete(
    "/remove/{item_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def remove(item_id: int):
    for i, item in enumerate(items):
        if item["ID"] == item_id:
            del items[i]
            return

    raise HTTPException(
        status_code=404,
        detail="Note not found"
    )


@app.get("/list", response_model=list[NoteOut])
def list_items():
    return items


@app.get("/search/")
def search(keyword: Optional[str] = None):
    for item in items:
        if keyword == item["Title"]:
            return item

    raise HTTPException(
        status_code=404,
        detail="No data found"
    )