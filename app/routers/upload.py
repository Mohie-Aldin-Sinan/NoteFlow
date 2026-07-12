from fastapi import APIRouter, UploadFile, File

from app.services import upload_service

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

@router.post("")
def upload_file(file: UploadFile = File(...)):
    return upload_service.upload_file(file)