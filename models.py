from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from database import Base

class Note(Base):
    __tablename__ = "notes"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column()
    content: Mapped[str | None] = mapped_column()