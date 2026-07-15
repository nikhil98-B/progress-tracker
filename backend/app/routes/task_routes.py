from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId

from app.database import tasks_collection, daily_progress_collection
from app.schemas.task_schema import TaskCreate, TaskUpdate, TaskOut
from app.utils.auth_utils import get_current_user

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


def _task_to_out(task: dict) -> TaskOut:
    return TaskOut(
        id=str(task["_id"]),
        userId=task["userId"],
        title=task["title"],
        icon=task.get("icon", "✅"),
        goalPerWeek=task.get("goalPerWeek", 7),
        isActive=task.get("isActive", True),
        createdAt=task["createdAt"],
    )


@router.get("", response_model=list[TaskOut])
async def list_tasks(current_user: dict = Depends(get_current_user)):
    cursor = tasks_collection.find({"userId": str(current_user["_id"]), "isActive": True})
    return [_task_to_out(t) async for t in cursor]


@router.post("", response_model=TaskOut)
async def create_task(payload: TaskCreate, current_user: dict = Depends(get_current_user)):
    doc = {
        "userId": str(current_user["_id"]),
        "title": payload.title,
        "icon": payload.icon,
        "goalPerWeek": payload.goalPerWeek,
        "isActive": True,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    result = await tasks_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    return _task_to_out(doc)


@router.patch("/{task_id}", response_model=TaskOut)
async def update_task(task_id: str, payload: TaskUpdate, current_user: dict = Depends(get_current_user)):
    task = await tasks_collection.find_one({"_id": ObjectId(task_id), "userId": str(current_user["_id"])})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if updates:
        await tasks_collection.update_one({"_id": ObjectId(task_id)}, {"$set": updates})
        task.update(updates)
    return _task_to_out(task)


@router.delete("/{task_id}")
async def delete_task(task_id: str, current_user: dict = Depends(get_current_user)):
    """Soft delete: keep history intact (mark inactive) rather than hard-deleting."""
    result = await tasks_collection.update_one(
        {"_id": ObjectId(task_id), "userId": str(current_user["_id"])},
        {"$set": {"isActive": False}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"success": True}
