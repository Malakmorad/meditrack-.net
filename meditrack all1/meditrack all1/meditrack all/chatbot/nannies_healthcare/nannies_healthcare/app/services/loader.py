from pathlib import Path
import json
from typing import List, Dict, Any, Optional

DATA_DIR = Path(__file__).resolve().parents[1] / "data"

def load_json_file(filename: str) -> List[Dict[str, Any]]:
    """
    Load JSON file from app/data/ directory.
    
    Args:
        filename: Name of the JSON file (e.g., "chat.json", "tasks.json")
        
    Returns:
        List of dictionaries containing the data
    """
    path = DATA_DIR / filename
    if not path.exists():
        return []
    
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
        # If data is a dict, convert to list
        if isinstance(data, dict):
            # Convert dict with id keys to list
            return [{"id": k, **v} if isinstance(v, dict) else {"id": k, "data": v} for k, v in data.items()]
        return data if isinstance(data, list) else []

def get_item_by_id(data: List[Dict[str, Any]], item_id: str) -> Optional[Dict[str, Any]]:
    """
    Find an item by its ID in the data list.
    
    Args:
        data: List of dictionaries
        item_id: ID to search for
        
    Returns:
        Dictionary with matching ID or None
    """
    for item in data:
        if item.get("id") == item_id:
            return item
    return None
