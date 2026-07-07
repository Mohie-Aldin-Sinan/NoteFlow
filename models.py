from sqlalchemy import String,ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from database import Base

class User(Base):
    __tablename__ = "users"

    id : Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str]

class Note(Base):
    __tablename__ = "notes"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column()
    content: Mapped[str | None] = mapped_column()
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))