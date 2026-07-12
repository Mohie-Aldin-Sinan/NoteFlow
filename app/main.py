from fastapi import FastAPI

from app.database import Base, engine
from app.routers.notes import router as notes_router
from app.routers.upload import router as upload_router
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(notes_router)
app.include_router(upload_router)

@app.get("/health")
def health():
    return {"status": "running"}