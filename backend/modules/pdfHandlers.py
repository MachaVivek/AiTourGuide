import os
import shutil  # to handle file copying between streams
from fastapi import UploadFile # FastAPI's type for handling uploaded files

UPLOAD_DIR="./uploaded_docs"

def save_uploaded_files(files: list[UploadFile]) -> list[str]:
    # Create the upload directory if it doesn’t exist
    os.mkdir(UPLOAD_DIR, exist_ok= True)

    file_paths=[]
    for file in files:
        temp_path= os.path.join(UPLOAD_DIR, file.filename)
        # Open a new local file and copy the uploaded file’s content into it
        with open(temp_path, "wb") as f:
            shutil.copyfileobj(file.file, f)
        file_paths.append(temp_path)
    # Return the list of all saved file paths
    return file_paths 