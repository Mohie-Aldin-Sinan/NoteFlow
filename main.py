from fastapi import FastAPI, HTTPException , status
from pydantic import BaseModel, Field
from typing import Optional, Annotated

app = FastAPI()


class Note(BaseModel):
    Title : Annotated[str, Field(min_length=3, max_length=10, default="Test",    title="name",description="enter name")]
    Content : Optional[Annotated[str, Field(min_length=5, max_length=20)]]

class NoteOut(BaseModel):
    Title : str

items  = []

@app.get("/")
def health():
    return {"status": "running"}


@app.post("/create" , response_model=list[NoteOut] , status_code=status.HTTP_201_CREATED)
def create(note: Note):
    knowledge = {
        "Title": note.Title, 
        "Content": note.Content
        }
    items.append(knowledge)
    return items

@app.get("/Retrieve/{item_id}" , response_model=NoteOut)
def retrieve(item_id : int):
    if item_id >= len(items) or item_id < 0:
        raise HTTPException(
            status_code = 404,
            detail = "invalid input path"
        )
    return items[item_id]

@app.put("/update/{item_id}", response_model=NoteOut)
def update(note : Note, item_id : int):
    if item_id >= len(items) or item_id < 0:
        raise HTTPException(
            status_code = 404,
            detail = "invalid input path"
        )
    items[item_id] = {
        "Title" : note.Title,
        "Content" : note.Content
    }
    return items

@app.delete("/remove/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove(item_id : int):
    if item_id >= len(items) or item_id < 0:
        raise HTTPException(
            status_code = 404,
            detail = "invalid input path"
        )
    del items[item_id]