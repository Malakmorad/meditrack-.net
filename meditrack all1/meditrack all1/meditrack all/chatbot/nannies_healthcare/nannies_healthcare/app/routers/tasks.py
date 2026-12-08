from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.services.loader import load_json_file, get_item_by_id

router = APIRouter()

@router.get("/", summary="Get all tasks data", description="Retrieve all task entries from the database")
async def get_all_tasks() -> Dict[str, Any]:
    """
    Get all tasks data from tasks.json
    """
    try:
        data = load_json_file("tasks.json")
        return {
            "count": len(data),
            "data": data
        }
    except FileNotFoundError:
        return {
            "count": 0,
            "data": [],
            "message": "No tasks data found"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading tasks data: {str(e)}")

@router.get("/{item_id}", summary="Get task by ID", description="Retrieve a specific task entry by its ID")
async def get_task_by_id(item_id: str) -> Dict[str, Any]:
    """
    Get a specific task entry by ID
    """
    try:
        data = load_json_file("tasks.json")
        item = get_item_by_id(data, item_id)
        
        if item is None:
            raise HTTPException(status_code=404, detail=f"Task entry with ID '{item_id}' not found")
        
        return item
    except HTTPException:
        raise
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Tasks data file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading tasks data: {str(e)}")

