import shutil
from pathlib import Path
import uuid

from fastapi import UploadFile, HTTPException
from app.logger import logger

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_TYPES = {
        "application/pdf",
        "image/png",
        "image/jpeg",
        "text/plain"
    }

MAX_FILE_SIZE = 5 * 1024 * 1024

def upload_file(file: UploadFile):
    if file.content_type not in ALLOWED_TYPES:
            logger.warning(f"Rejected upload: {file.filename}")
            raise HTTPException(
                status_code=400,
                detail="Unsupported file type"
            )

    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)

    if file_size > MAX_FILE_SIZE:
         logger.warning(f"Rejected Upload: {file.filename} exceeds size limit")
         raise HTTPException(
              status_code=400,
              detail="File too large"
         )
    
    extension = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{extension}"

    file_path = UPLOAD_DIR / unique_filename

    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, 
        buffer)

    logger.info(f"Uploaded file: {unique_filename}")
    
    return{
        "original_filename": file.filename,
        "saved_filename": unique_filename,
        "url": f"/uploads/{unique_filename}",
        "content_type": file.content_type,
        "message":  "File uploaded successfully"
    }