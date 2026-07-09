from fastapi import FastAPI

from app.database import Base, engine
from app.routers.notes import router as notes_router

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.include_router(notes_router)


@app.get("/health")
def health():
    return {"status": "running"}