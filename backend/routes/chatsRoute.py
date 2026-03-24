from fastapi.responses import JSONResponse
from pydantic import BaseModel
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from prisma_client import Prisma
from dependencies import get_db_instance
from typing import List
import statistics
from auth_utils import get_current_user, require_admin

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
    isFavorite: bool


router = APIRouter(prefix="/chats", tags=["Chats"])


@router.post("/createCollection", response_model=CollectionResponse)
async def create_collection(collection_data: CollectionCreate, db: Prisma = Depends(get_db_instance), user=Depends(get_current_user)):
    try:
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
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@router.post("/createChat", response_model=ChatResponse)
async def create_chat(chat_data: ChatCreate, db: Prisma = Depends(get_db_instance), user=Depends(get_current_user)):
    try:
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
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/getCollectionsByUserId/{user_id}", response_model=List[CollectionChatCount])
async def get_collections_by_user(user_id: str, db: Prisma = Depends(get_db_instance), user=Depends(get_current_user)):
    try:
        collections = await db.collection.find_many(where={"userId": user_id})

        results = []
        for collection in collections:
            chats_count = await db.chat.count(where={"collectionId": collection.id})
            results.append(
                CollectionChatCount(
                    collectionId=collection.id,
                    title=collection.title,
                    chatsCount=chats_count,
                    isFavorite=collection.isFavorite
                )
            )

        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/getChatsByCollectionId/{collection_id}", response_model=list[ChatResponse])
async def get_chats_by_collection(collection_id: str, db: Prisma = Depends(get_db_instance), user=Depends(get_current_user)):
    try:
        chats = await db.chat.find_many(
            where={"collectionId": collection_id},
            order={"timestamp": "asc"}
        )
        return chats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/toggleFavorite/{collection_id}")
async def toggle_favorite(collection_id: str, db: Prisma = Depends(get_db_instance), user=Depends(get_current_user)):
    try:
        collection = await db.collection.find_unique(where={"id": collection_id})
        if not collection:
            raise HTTPException(status_code=404, detail="Collection not found")

        updated_collection = await db.collection.update(
            where={"id": collection_id},
            data={"isFavorite": not collection.isFavorite}
        )

        return {"message": "Favorite status toggled successfully", "isFavorite": updated_collection.isFavorite}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/adminReport")
async def admin_report(db: Prisma = Depends(get_db_instance), user=Depends(require_admin)):
    try:
        # Fetch all users
        users = await db.user.find_many(
            include={"collections": {"include": {"chats": True}}}
        )

        # Compute top-level summary counts
        total_users = len(users)
        total_collections = sum(len(user.collections) for user in users)
        total_chats = sum(len(c.chats) for user in users for c in user.collections)

        # Build detailed users info
        usersSampleData = []
        for idx, user in enumerate(users, start=1):
            chats_count = sum(len(c.chats) for c in user.collections)
            collections_count = len(user.collections)

            # Parse date safely
            enrolled_date = None
            if user.collections:
                enrolled_date = user.collections[0].createdAt.strftime("%Y-%m-%d")
            else:
                enrolled_date = datetime.now().strftime("%Y-%m-%d")

            usersSampleData.append({
                "id": idx,
                "email": user.email,
                "name": f"{user.name or ''} {user.lastName or ''}".strip() or "Unknown User",
                "chats_count": chats_count,
                "collections_count": collections_count,
                "enrolled_date": enrolled_date,
                "phone_number": user.phoneNo or "N/A",
                "date_of_birth": user.dob or "N/A",
                "fields_interested": user.interests or [],
                "rating": round(min(5.0, 3.5 + 1.5 * (chats_count / (total_chats + 1))), 1),
                "feedback": "Active learner, loves exploring AI concepts." if chats_count > 10 else "Needs more engagement."
            })

        # Compute average rating (simple derived metric)
        ratings = [u["rating"] for u in usersSampleData if "rating" in u]
        avg_rating = round(statistics.mean(ratings), 1) if ratings else 0

        # Build final response structure
        data = {
            "users": {
                "count": total_users,
                "message": "Total users enrolled"
            },
            "chats": {
                "count": total_chats,
                "message": "Total messages generated"
            },
            "collections": {
                "count": total_collections,
                "message": "Total Collections created"
            },
            "rating": {
                "rating": avg_rating,
                "message": "Application growing"
            },
            "userDetails": usersSampleData
        }

        return JSONResponse(status_code=200, content=data)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))