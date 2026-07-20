from pydantic import BaseModel, EmailStr, Field
from typing import Annotated

class UserCreate(BaseModel):
    username: Annotated[str, Field(min_length=3, max_length=50)]

    email: EmailStr

    password: Annotated[str, Field(min_length=8, max_length=128)]

class UserResponse(BaseModel):
    id: int

    username: str

    email: EmailStr

    model_config = {
        "from_attributes": True
    }

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str

class RefreshTokenRequest(BaseModel):
    refresh_token: str