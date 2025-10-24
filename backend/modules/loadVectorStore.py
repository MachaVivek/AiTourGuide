import os
import time
from pathlib import Path
from dotenv import load_dotenv
from tqdm.auto import tqdm
from pinecone import Pinecone, ServerlessSpec
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings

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

# -------------------- Load & Embed PDFs --------------------
def load_vector_store(uploaded_files):
    file_paths = []
    for file in uploaded_files:
        save_path = Path(UPLOAD_DIR) / file.filename
        with open(save_path, "wb") as f:
            f.write(file.file.read())
        file_paths.append(str(save_path))

    for file_path in file_paths:
        loader = PyPDFLoader(file_path)
        documents = loader.load()

        splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=100)
        chunks = splitter.split_documents(documents)

        texts = [chunk.page_content for chunk in chunks]
        # metadata = [chunk.metadata for chunk in chunks]

        metadata = []
        for chunk in chunks:
            meta = chunk.metadata
            meta["sources"] = meta.get("source", Path(file_path).name)  # add or rename key
            metadata.append(meta)

        ids = [f"{Path(file_path).stem}-{i}" for i in range(len(chunks))]

        print(f"Embedding {len(texts)} chunks locally...")
        embeddings = get_local_embeddings(texts)
        
        print("Embedding complete.")

        print("Uploading to Pinecone...")
        with tqdm(total=len(embeddings), desc="Upserting to Pinecone") as progress:
            index.upsert(vectors=zip(ids, embeddings, metadata))
            progress.update(len(embeddings))

        print(f"Upload complete for {file_path}")
