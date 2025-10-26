from pydantic import BaseModel
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from prisma_client import Prisma
from dependencies import get_db_instance
from typing import List


class CollectionCreate(BaseModel):
    title: str
    userId: str

class ChatCreate(BaseModel):
    collectionId: str
    question: str
    answer: str

class ChatResponse(BaseModel):
    id: str
    question: str
    answer: str
    timestamp: datetime

class CollectionResponse(BaseModel):
    id: str
    title: str
    createdAt: datetime


class CollectionChatCount(BaseModel):
    collectionId: str
    title: str
    chatsCount: int


router = APIRouter(prefix="/chats", tags=["Chats"])


@router.post("/createCollection", response_model=CollectionResponse)
async def create_collection(collection_data: CollectionCreate, db: Prisma = Depends(get_db_instance)):
    user = await db.user.find_unique(where={"id": collection_data.userId})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    new_collection = await db.collection.create(
        data={
            "title": collection_data.title,
            "userId": collection_data.userId
        }
    )
    return new_collection



@router.post("/createChat", response_model=ChatResponse)
async def create_chat(chat_data: ChatCreate, db: Prisma = Depends(get_db_instance)):
    collection = await db.collection.find_unique(where={"id": chat_data.collectionId})
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")

    new_chat = await db.chat.create(
        data={
            "question": chat_data.question,
            "answer": chat_data.answer,
            "collectionId": chat_data.collectionId
        }
    )
    return new_chat



@router.get("/getCollectionsByUserId/{user_id}", response_model=List[CollectionChatCount])
async def get_collections_by_user(user_id: str, db: Prisma = Depends(get_db_instance)):
    collections = await db.collection.find_many(where={"userId": user_id})

    results = []
    for collection in collections:
        chats_count = await db.chat.count(where={"collectionId": collection.id})
        results.append(
            CollectionChatCount(
                collectionId=collection.id,
                title=collection.title,
                chatsCount=chats_count
            )
        )

    return results

@router.get("/getChatsByCollectionId/{collection_id}", response_model=list[ChatResponse])
async def get_chats_by_collection(collection_id: str, db: Prisma = Depends(get_db_instance)):
    chats = await db.chat.find_many(
        where={"collectionId": collection_id},
        order={"timestamp": "asc"}
    )
    return chats

