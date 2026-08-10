from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
import os
from dotenv import load_dotenv
load_dotenv()
client = AsyncIOMotorClient(os.getenv("MONGO_URI"))
db = client["surveillance"]

events_col = db["events"]
incidents_col = db["incidents"]
cameras_col = db["cameras"]

async def save_event(event: dict):
    event["timestamp"] = datetime.utcnow()
    result = await events_col.insert_one(event)
    return str(result.inserted_id)
async def save_incident(incident: dict):
    incident["created_at"] = datetime.utcnow()
    result = await incidents_col.insert_one(incident)
    return str(result.inserted_id)

async def get_recent_events(limit=50):
    cursor = events_col.find().sort("timestamp", -1).limit(limit)
    events = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        # Convert datetime fields to ISO string
        if "timestamp" in doc and hasattr(doc["timestamp"], "isoformat"):
            doc["timestamp"] = doc["timestamp"].isoformat()
        if "created_at" in doc and hasattr(doc["created_at"], "isoformat"):
            doc["created_at"] = doc["created_at"].isoformat()
        events.append(doc)
    return events

async def get_incidents(limit=20):
    cursor = incidents_col.find().sort("created_at", -1).limit(limit)
    incidents = []
    async for doc in cursor:
        doc["_id"] = str(doc["_id"])
        if "timestamp" in doc and hasattr(doc["timestamp"], "isoformat"):
            doc["timestamp"] = doc["timestamp"].isoformat()
        if "created_at" in doc and hasattr(doc["created_at"], "isoformat"):
            doc["created_at"] = doc["created_at"].isoformat()
        incidents.append(doc)
    return incidents
