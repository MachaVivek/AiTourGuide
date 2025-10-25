from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from middleware.exceptionHandler import catch_exception_middleware
from prisma import Prisma

from routes.uploadPdfsRoute import router as upload_pdfs_router
from routes.userQueryRoute import router as user_query_router

app= FastAPI(
    title="Ai tour guide backend",
    version="1.0.0", 
    description="Backend for Ai tour guide application"
)

db = Prisma()

@app.on_event("startup")
async def connect_db():
    await db.connect()

@app.on_event("shutdown")
async def disconnect_db():
    await db.disconnect()

# cors setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# adding middleware
app.middleware("http")(catch_exception_middleware)
 

# include routes
app.include_router(upload_pdfs_router)
app.include_router(user_query_router)
