from datetime import date as date_cls, datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from app.database import tasks_collection, daily_progress_collection
from app.schemas.progress_schema import ToggleTaskCompletion, DailyProgressOut, HeatmapDay
from app.utils.auth_utils import get_current_user
from app.utils.streak_utils import level_for_ratio

router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.post("/toggle", response_model=DailyProgressOut)
async def toggle_task_completion(payload: ToggleTaskCompletion, current_user: dict = Depends(get_current_user)):
    """Marks a task complete/incomplete for a given day and recalculates that day's totals."""
    user_id = str(current_user["_id"])

    total_tasks = await tasks_collection.count_documents({"userId": user_id, "isActive": True})

    existing = await daily_progress_collection.find_one({"userId": user_id, "date": payload.date})
    completed_ids = set(existing.get("completedTaskIds", [])) if existing else set()

    if payload.completed:
        completed_ids.add(payload.taskId)
    else:
        completed_ids.discard(payload.taskId)

    tasks_completed = len(completed_ids)
    ratio = round(tasks_completed / total_tasks, 4) if total_tasks else 0.0

    doc = {
        "userId": user_id,
        "date": payload.date,
        "tasksCompleted": tasks_completed,
        "totalTasks": total_tasks,
        "completionRatio": ratio,
        "completedTaskIds": list(completed_ids),
        "updatedAt": datetime.now(timezone.utc).isoformat(),
    }

    await daily_progress_collection.update_one(
        {"userId": user_id, "date": payload.date},
        {"$set": doc},
        upsert=True,
    )
    return DailyProgressOut(**doc)


@router.get("/today", response_model=DailyProgressOut)
async def get_today(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    today = date_cls.today().isoformat()
    total_tasks = await tasks_collection.count_documents({"userId": user_id, "isActive": True})

    entry = await daily_progress_collection.find_one({"userId": user_id, "date": today})
    if not entry:
        return DailyProgressOut(date=today, tasksCompleted=0, totalTasks=total_tasks, completionRatio=0.0, completedTaskIds=[])

    return DailyProgressOut(
        date=today,
        tasksCompleted=entry["tasksCompleted"],
        totalTasks=total_tasks,
        completionRatio=round(entry["tasksCompleted"] / total_tasks, 4) if total_tasks else 0.0,
        completedTaskIds=entry.get("completedTaskIds", []),
    )


@router.get("/heatmap", response_model=list[HeatmapDay])
async def get_heatmap(current_user: dict = Depends(get_current_user)):
    """Returns every day with activity in the last 365 days, for the contribution grid."""
    user_id = str(current_user["_id"])
    cursor = daily_progress_collection.find({"userId": user_id})
    days = []
    async for entry in cursor:
        days.append(HeatmapDay(
            date=entry["date"],
            count=entry["tasksCompleted"],
            level=level_for_ratio(entry.get("completionRatio", 0)),
        ))
    return days
