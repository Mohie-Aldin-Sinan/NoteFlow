from fastapi import APIRouter, Depends, File, UploadFile

from app.dependencies import get_current_user
from app.models.user import User
from app.services import upload_service

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

@router.post("")
def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    return upload_service.upload_file(file)