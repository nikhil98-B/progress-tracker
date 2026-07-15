"""
MongoDB connection using Motor (async driver).
One shared client is created at startup and reused everywhere.
"""
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client = AsyncIOMotorClient(settings.MONGO_URI)
db = client[settings.DB_NAME]

# Collections
users_collection = db["users"]
tasks_collection = db["tasks"]
daily_progress_collection = db["daily_progress"]


async def init_indexes():
    """Create indexes once at startup for fast lookups + uniqueness."""
    await users_collection.create_index("email", unique=True)
    await tasks_collection.create_index("userId")
    await daily_progress_collection.create_index([("userId", 1), ("date", 1)], unique=True)
