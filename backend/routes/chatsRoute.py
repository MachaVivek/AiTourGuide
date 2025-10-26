from pydantic import BaseModel
from fastapi import APIRouter, Depends, Query
from prisma_client import Prisma
from dependencies import get_db_instance

from zoneinfo import ZoneInfo
from typing import List, Dict

router = APIRouter(prefix="/chats", tags=["Chats"])

class ChatMessageResponse(BaseModel):
    id: str
    question: str
    answer: str

class ChatMessageCreate(BaseModel):
    userId: str
    question: str
    answer: str

class ChatDetail(BaseModel):
    timestamp: str
    question: str
    answer: str

class ChatSummary(BaseModel):
    date: str
    chat_count: int




@router.post("/create", response_model=ChatMessageResponse)
async def create_chat_message(chat_message: ChatMessageCreate, db: Prisma = Depends(get_db_instance)):
    # Create the chat
    new_chat = await db.chat.create(
        data={
            "question": chat_message.question,
            "answer": chat_message.answer
        }
    )

    # Create the mapping
    await db.chatmapping.create(
        data={
            "chatId": new_chat.id,
            "userId": chat_message.userId
        }
    )

    return new_chat


@router.get("/chats-history/{user_id}")
async def get_chats_history(
    user_id: str,
    date: str | None = Query(None),       # optional filter by YYYY-MM-DD
    timezone: str = Query("UTC"),         # user's timezone
    db: Prisma = Depends(get_db_instance)
):
    # if date given -> Returns full chat details (question + answer + timestamp) for that date.
    # if date not given -> Returns grouped summary: [{ date, chat_count }] per day.
    
    chat_mappings = await db.chatmapping.find_many(
        where={"userId": user_id},
        include={"chat": True}
    )

    if not chat_mappings:
        return []

    try:
        user_zone = ZoneInfo(timezone)
    except Exception:
        user_zone = ZoneInfo("UTC")

    # If date is provided -> return full chat details for that day
    if date:
        result: List[ChatDetail] = []
        for mapping in chat_mappings:
            local_dt = mapping.timestamp.astimezone(user_zone)
            local_date_str = local_dt.strftime("%Y-%m-%d")
            if local_date_str == date:
                result.append(
                    ChatDetail(
                        timestamp=local_dt.isoformat(),
                        question=mapping.chat.question,
                        answer=mapping.chat.answer
                    )
                )

        result.sort(key=lambda x: x.timestamp)
        return result

    # Else -> return daily summary counts
    history_summary: Dict[str, int] = {}
    for mapping in chat_mappings:
        local_dt = mapping.timestamp.astimezone(user_zone)
        local_date_str = local_dt.strftime("%Y-%m-%d")
        history_summary[local_date_str] = history_summary.get(local_date_str, 0) + 1

    summary_result = [
        ChatSummary(date=d, chat_count=c)
        for d, c in sorted(history_summary.items(), reverse=True)
    ]

    return summary_result
