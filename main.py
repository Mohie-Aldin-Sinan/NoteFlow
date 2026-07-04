from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel, Field
from typing import Optional, Annotated
from database import Base, engine
import models

Base.metadata.create_all(bind=engine)

app = FastAPI()


class Note(BaseModel):
    Title: Annotated[
        str,
        Field(
            min_length=3,
            max_length=10,
            default="Test",
            title="name",
            description="enter name",
        ),
    ]
    Content: Optional[
        Annotated[
            str,
            Field(min_length=5, max_length=20)
        ]
    ]


class NoteOut(BaseModel):
    ID: int
    Title: str


count = 0
items = []


@app.get("/")
def health():
    return {"status": "running"}


@app.post(
    "/create",
    response_model=list[NoteOut],
    status_code=status.HTTP_201_CREATED
)
def create(note: Note):
    global count

    count += 1

    knowledge = {
        "ID": count,
        "Title": note.Title,
        "Content": note.Content
    }

    items.append(knowledge)

    return items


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