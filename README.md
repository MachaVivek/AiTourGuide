What is UV?

Uv is new ultra-fast Python project manager created by  **Astral (the same team behind Ruff and Rye)** . It’s like a modern replacement for  **`pip`** ,  **`venv`** , and **`pip-tools`** combined — used for dependency management, virtual environments, and packaging — but written in  **Rust** , so it’s blazing fast

https://console.groq.com/keys -> get groq api keys

Create a pinecone account, after creating a new project you will get pinecone api key

Indexes in Pinecone Analogy

* **Books** → your documents (PDFs, text, etc.)
* **Library shelves** → Pinecone index
* **Embedding vector** → barcode on each book that tells the system what it’s about
* **Searching** → “find me books similar to this query”



To run a fastapi application use the below command

- uvicorn main:app --reload

Prisma for python

- prisma db push -> Useful for **development** or prototyping. Does not create migration history.
- prisma generate -> to update prisma client
- prisma migrate dev --name init -> to update the database with migrations

File storage

- **Pinecone** = search brain (stores embeddings + text chunks)
- **Supabase** = long-term file storage (optional, for backup/viewing)
- **LLM** = only consumes text chunks retrieved from Pinecone
