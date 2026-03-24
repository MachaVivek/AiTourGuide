from fastapi import Body, UploadFile, APIRouter, File, HTTPException, Depends
from fastapi.responses import JSONResponse

from typing import List

from modules.loadVectorStore import load_docs_vector_store, load_vector_store 
from langchain_community.document_loaders import WebBaseLoader
from logger import logger
from pydantic import BaseModel, HttpUrl
from auth_utils import require_admin


router= APIRouter(tags=["Uploads"])

class URLRequest(BaseModel):
    url: str 

@router.post("/upload-pdfs") # post API endpoint 
async def uploadPdfs(files: List[UploadFile]= File(...), user=Depends(require_admin)):  # accept multiple uploaded PDF files
    try:
        logger.info("Received request to upload PDFs")
        await load_vector_store(files)
        logger.info("Document added to vectorstore")
        return JSONResponse(status_code=200, content={"message": "PDFs uploaded and processed successfully. Vector store updated"})
    except Exception as e:
        logger.exception(f"Error while uploading pdfs")
        return JSONResponse(status_code=500, content={"error": str(e)})
    
@router.post("/upload-url")
async def upload_url(request: URLRequest, user=Depends(require_admin)):
    try:
        url = request.url
        logger.info(f"Fetching content from URL: {url}")
        loader = WebBaseLoader(url)
        docs = loader.load()  # list of Document objects
        if not docs:
            raise HTTPException(status_code=400, detail="No content found at the URL")
        
        load_docs_vector_store(docs=docs)  # now works with web content
        return {"message": "Web page content loaded and embedded successfully."}
    
    except Exception as e:
        logger.error(f"Error uploading URL: {e}")
        raise HTTPException(status_code=500, detail=str(e))