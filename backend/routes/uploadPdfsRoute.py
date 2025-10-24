from fastapi import UploadFile, APIRouter, File
from fastapi.responses import JSONResponse

from typing import List
from modules.loadVectorStore import load_vector_store 

from logger import logger


router= APIRouter()

@router.post("/upload-pdfs") # post API endpoint 
async def uploadPdfs(files: List[UploadFile]= File(...)):  # accept multiple uploaded PDF files
    try:
        logger.info("Received request to upload PDFs")
        load_vector_store(files)
        logger.info("Document added to vectorstore")
        return JSONResponse(status_code=200, content={"message": "PDFs uploaded and processed successfully. Vector store updated"})
    except Exception as e:
        logger.exception(f"Error while uploading pdfs")
        return JSONResponse(status_code=500, content={"error": str(e)})
