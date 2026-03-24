from fastapi import APIRouter, Form, Depends
from fastapi.responses import JSONResponse
from modules.llm import llm_chain
from modules.queryHandlers import query_chain

from langchain_core.documents import Document
from langchain_core.retrievers import BaseRetriever
from langchain_huggingface import HuggingFaceEmbeddings  # updated import

from pinecone import Pinecone
from pydantic import Field
from typing import List, Optional
from auth_utils import get_current_user

from logger import logger
import os

router = APIRouter(tags=["User Query"])


# -------------------- Hugging Face Embedding Helper --------------------
# Using local embeddings instead of Hugging Face API
embedding_model = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    model_kwargs={"device": "cpu"},  # "cuda" if GPU available
    encode_kwargs={"normalize_embeddings": True}
)

# Initialize Pinecone client and index globally (runs once on startup)
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
pinecone_index = pc.Index(os.getenv("PINECONE_INDEX_NAME"))

def get_huggingface_embedding(text: str):
    """
    Get a single text embedding using local Hugging Face model.
    """
    return embedding_model.embed_query(text)


@router.post("/user-query")
async def userQuery(question: str = Form(...), user=Depends(get_current_user)):
    try:
        logger.info(f"Received user query: {question}")

        # Generate embedding for the query using local Hugging Face
        embedded_query = get_huggingface_embedding(question)

        # Search similar documents in Pinecone
        res = pinecone_index.query(
            vector=embedded_query,
            top_k=5,
            include_metadata=True
        )

        # Convert matches to Document objects
        docs = [
            Document(
                page_content=match["metadata"].get("text", ""),
                metadata=match["metadata"]
            ) for match in res["matches"]
        ]

        # Simple Retriever class for LLM chain
        class SimpleRetriever(BaseRetriever):
            tags: Optional[List[str]] = Field(default_factory=list)
            metadata: Optional[dict] = Field(default_factory=dict)

            def __init__(self, documents: List[Document]):
                super().__init__()
                self._docs = documents

            def _get_relevant_documents(self, query: str) -> List[Document]:
                return self._docs

        retriever = SimpleRetriever(documents=docs)
        chain = llm_chain(retriever=retriever)

        # Pass question as positional argument
        result = query_chain(chain, question)

        logger.info("Query processed successfully")
        return result

    except Exception as e:
        logger.exception(f"Error while processing user query: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})
