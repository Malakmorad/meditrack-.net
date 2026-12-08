from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional
from app.services.loader import load_json_file, get_item_by_id
from app.services.chatbot_engine import generate_reply

router = APIRouter()

@router.get("/", summary="Get all chat data", description="Retrieve all chat entries from the database")
async def get_all_chat() -> Dict[str, Any]:
    """
    Get all chat data from chat.json
    """
    try:
        data = load_json_file("chat.json")
        return {
            "count": len(data),
            "data": data
        }
    except FileNotFoundError:
        return {
            "count": 0,
            "data": [],
            "message": "No chat data found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading chat data: {str(e)}")

@router.get("/{item_id}", summary="Get chat by ID", description="Retrieve a specific chat entry by its ID")
async def get_chat_by_id(item_id: str) -> Dict[str, Any]:
    """
    Get a specific chat entry by ID
    """
    try:
        data = load_json_file("chat.json")
        item = get_item_by_id(data, item_id)
        
        if item is None:
            raise HTTPException(status_code=404, detail=f"Chat entry with ID '{item_id}' not found")
        
        return item
    except HTTPException:
        raise
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Chat data file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading chat data: {str(e)}")


class ChatMessageRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    # Reserved for future UI support (multi-turn). Keep optional for now.
    history: Optional[List[Dict[str, Any]]] = None


class ChatMessageResponse(BaseModel):
    reply: str
    sources: List[Dict[str, Any]] = []


@router.post(
    "/message",
    summary="Chatbot message",
    description="Send a message and receive an AI/chatbot reply (OpenAI if configured, otherwise local fallback).",
    response_model=ChatMessageResponse,
)
async def post_chat_message(payload: ChatMessageRequest) -> ChatMessageResponse:
    try:
        reply, sources = generate_reply(payload.message)
        return ChatMessageResponse(reply=reply, sources=sources)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating reply: {str(e)}")
