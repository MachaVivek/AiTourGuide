import os
import time
from pathlib import Path
from dotenv import load_dotenv
from tqdm.auto import tqdm
from pinecone import Pinecone, ServerlessSpec
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
import requests
from tempfile import NamedTemporaryFile
from logger import logger
from uuid import uuid4


from supabaseClient import upload_pdf_to_supabase

# -------------------- Load environment --------------------
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINE_ENV = "us-east-1"
PINECONE_INDEX_NAME = "air-tourist-guide-index"

UPLOAD_DIR = "./uploaded_docs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# -------------------- Pinecone Setup --------------------
pc = Pinecone(api_key=PINECONE_API_KEY)
spec = ServerlessSpec(cloud="aws", region=PINE_ENV)
existing_indexes = [i["name"] for i in pc.list_indexes()]

if PINECONE_INDEX_NAME not in existing_indexes:
    pc.create_index(
        name=PINECONE_INDEX_NAME,
        dimension=384,  # Dimension for all-MiniLM-L6-v2 embeddings
        metric="dotproduct",
        spec=spec,
    )
    while not pc.describe_index(PINECONE_INDEX_NAME)["status"]["ready"]:
        time.sleep(1)

index = pc.Index(PINECONE_INDEX_NAME)

# -------------------- Local Hugging Face Embeddings --------------------
hf_embedder = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)

def get_local_embeddings(texts):
    embeddings = []
    for text in tqdm(texts, desc="Generating embeddings locally"):
        emb = hf_embedder.embed_query(text)  # single text embedding
        embeddings.append(emb)
    return embeddings

# -------------------- Load & Embed --------------------

async def load_vector_store(uploaded_files):
    for file in uploaded_files:
        # Upload PDF to Supabase
        result = await upload_pdf_to_supabase(file)
        file_url = result["url"]

        # Download the PDF temporarily for processing
        response = requests.get(file_url)
        response.raise_for_status()

        with NamedTemporaryFile(delete=True, suffix=".pdf") as temp_pdf:
            temp_pdf.write(response.content)
            temp_pdf.flush()

            # Load & split PDF
            loader = PyPDFLoader(temp_pdf.name)
            documents = loader.load()

            splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=100)
            chunks = splitter.split_documents(documents)

            texts = [chunk.page_content for chunk in chunks]
            metadata = []
            for i, chunk in enumerate(chunks):
                meta = chunk.metadata
                meta["sources"] = [file.filename, file_url]
                metadata.append(meta)

            ids = [f"{Path(file.filename).stem}-{i}" for i in range(len(chunks))]

            embeddings = get_local_embeddings(texts)

            logger.info(f"Uploading {len(embeddings)} vectors to Pinecone index")
            index.upsert(vectors=zip(ids, embeddings, metadata))
            logger.info("All files processed and uploaded to Pinecone index")


def load_docs_vector_store(docs):
    # Load LangChain Document objects into Pinecone embeddings.
    if not docs:
        return

    # Chunk documents
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    chunks = []
    for doc in docs:
        split_texts = text_splitter.split_text(doc.page_content)
        for i, chunk in enumerate(split_texts):
            chunks.append({
                "text": chunk,
                "metadata": {**doc.metadata, "chunk": i}
            })

    # Create embeddings
    ids = [str(uuid4()) for _ in chunks]
    embeddings = get_local_embeddings([chunk["text"] for chunk in chunks])
    metadata_list = [chunk["metadata"] for chunk in chunks]
    # Upsert to Pinecone
    index.upsert(vectors=zip(ids, embeddings, metadata_list))
    logger.info("All web urls processed and uploaded to Pinecone index")