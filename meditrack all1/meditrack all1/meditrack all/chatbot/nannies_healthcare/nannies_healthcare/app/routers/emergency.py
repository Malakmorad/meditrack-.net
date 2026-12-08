from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.services.loader import load_json_file, get_item_by_id

router = APIRouter()

@router.get("/", summary="Get all emergency data", description="Retrieve all emergency protocol entries from the database")
async def get_all_emergency() -> Dict[str, Any]:
    """
    Get all emergency data from emergency.json
    """
    try:
        data = load_json_file("emergency.json")
        return {
            "count": len(data),
            "data": data
        }
    except FileNotFoundError:
        return {
            "count": 0,
            "data": [],
            "message": "No emergency data found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading emergency data: {str(e)}")

@router.get("/{item_id}", summary="Get emergency by ID", description="Retrieve a specific emergency protocol entry by its ID")
async def get_emergency_by_id(item_id: str) -> Dict[str, Any]:
    """
    Get a specific emergency entry by ID
    """
    try:
        data = load_json_file("emergency.json")
        item = get_item_by_id(data, item_id)
        
        if item is None:
            raise HTTPException(status_code=404, detail=f"Emergency entry with ID '{item_id}' not found")
        
        return item
    except HTTPException:
        raise
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Emergency data file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading emergency data: {str(e)}")

