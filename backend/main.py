from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from middleware.exceptionHandler import catch_exception_middleware
from  prisma_instance import db, connect_db, disconnect_db
from contextlib import asynccontextmanager

from routes.uploadPdfsRoute import router as upload_pdfs_router
from routes.userQueryRoute import router as user_query_router
from routes.usersRoute import router as user_router
from routes.chatsRoute import router as chats_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await db.connect()
    print("Prisma connected")
    yield
    await db.disconnect()
    print("Prisma disconnected")


app= FastAPI(
    title="Ai tour guide backend",
    version="1.0.0", 
    description="Backend for Ai tour guide application",
    lifespan=lifespan
)

@app.on_event("startup")
async def startup():
    await connect_db()

@app.on_event("shutdown")
async def shutdown():
    await disconnect_db()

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
app.include_router(user_router)
app.include_router(chats_router)
