from pydantic import BaseModel, Field, ConfigDict
from typing import Annotated,Optional

class NoteCreate(BaseModel):
    title : Annotated[str, Field(min_length=3, max_length=100)]
    content : Annotated[str | None, Field(min_length=5)] = None

class NoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id : int
    title : str
    content : str | None

class NoteUpdate(BaseModel):
    title : str | None = None
    content : str | None = None

class PaginatedNotesResponse(BaseModel):
    items: list[NoteResponse]
    total: int
    skip: int
    limit: int