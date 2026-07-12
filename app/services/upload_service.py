import shutil
from pathlib import Path

from fastapi import UploadFile

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

def upload_file(file: UploadFile):
    file_path = UPLOAD_DIR / file.filename

    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return{
        "filename": file.filename,
        "content_type": file.content_type,
        "message":  "File uploaded successfully"
    }