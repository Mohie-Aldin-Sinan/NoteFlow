from app.logger import logger

def note_created_log(note_id: int):
    logger.info(f"Background Task: Note {note_id} was created")