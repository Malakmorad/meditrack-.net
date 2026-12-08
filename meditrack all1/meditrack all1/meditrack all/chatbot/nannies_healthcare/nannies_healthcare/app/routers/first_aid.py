from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.services.loader import load_json_file, get_item_by_id

router = APIRouter()

@router.get("/", summary="Get all first aid data", description="Retrieve all first aid protocol entries from the database")
async def get_all_first_aid() -> Dict[str, Any]:
    """
    Get all first aid data from first_aid.json
    """
    try:
        data = load_json_file("first_aid.json")
        return {
            "count": len(data),
            "data": data
        }
    except FileNotFoundError:
        return {
            "count": 0,
            "data": [],
            "message": "No first aid data found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading first aid data: {str(e)}")

@router.get("/{item_id}", summary="Get first aid by ID", description="Retrieve a specific first aid protocol entry by its ID")
async def get_first_aid_by_id(item_id: str) -> Dict[str, Any]:
    """
    Get a specific first aid entry by ID
    """
    try:
        data = load_json_file("first_aid.json")
        item = get_item_by_id(data, item_id)
        
        if item is None:
            raise HTTPException(status_code=404, detail=f"First aid entry with ID '{item_id}' not found")
        
        return item
    except HTTPException:
        raise
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="First aid data file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading first aid data: {str(e)}")
