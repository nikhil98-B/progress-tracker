from datetime import date as date_cls, timedelta

from fastapi import APIRouter, Depends

from app.database import tasks_collection, daily_progress_collection
from app.schemas.progress_schema import AnalyticsOut
from app.utils.auth_utils import get_current_user
from app.utils.streak_utils import calculate_streaks

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

# Streak badge thresholds (days) -> label shown on the badge
BADGE_THRESHOLDS = [
    (3, "First Spark", "🔥"),
    (7, "1 Week Strong", "🥉"),
    (14, "Two-Week Grind", "🥈"),
    (30, "Monthly Master", "🥇"),
    (60, "Unstoppable", "💎"),
    (100, "Century Streak", "👑"),
]


@router.get("", response_model=AnalyticsOut)
async def get_analytics(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    today = date_cls.today()

    all_entries = [e async for e in daily_progress_collection.find({"userId": user_id})]
    active_dates = {e["date"] for e in all_entries if e["tasksCompleted"] > 0}

    current_streak, longest_streak = calculate_streaks(active_dates)

    # Weekly progress: % of goal-days hit across this week (Mon-Sun) so far
    week_start = today - timedelta(days=today.weekday())
    week_dates = {(week_start + timedelta(days=i)).isoformat() for i in range((today - week_start).days + 1)}
    week_entries = [e for e in all_entries if e["date"] in week_dates]
    total_tasks = await tasks_collection.count_documents({"userId": user_id, "isActive": True})

    if total_tasks and week_entries:
        weekly_progress = round(
            sum(e["tasksCompleted"] for e in week_entries) / (total_tasks * len(week_dates)) * 100, 1
        )
    else:
        weekly_progress = 0.0

    # Monthly consistency: % of the last 30 days that had any activity
    last_30 = {(today - timedelta(days=i)).isoformat() for i in range(30)}
    active_in_30 = len(active_dates & last_30)
    monthly_consistency = round((active_in_30 / 30) * 100, 1)

    weekly_goal_completions = len([d for d in week_dates if d in active_dates])

    return AnalyticsOut(
        currentStreak=current_streak,
        longestStreak=longest_streak,
        weeklyProgress=weekly_progress,
        monthlyConsistency=monthly_consistency,
        weeklyGoalCompletions=weekly_goal_completions,
        weeklyGoalTarget=7,
    )


@router.get("/badges")
async def get_badges(current_user: dict = Depends(get_current_user)):
    user_id = str(current_user["_id"])
    all_entries = [e async for e in daily_progress_collection.find({"userId": user_id})]
    active_dates = {e["date"] for e in all_entries if e["tasksCompleted"] > 0}
    _, longest_streak = calculate_streaks(active_dates)

    return [
        {"label": label, "icon": icon, "threshold": days, "unlocked": longest_streak >= days}
        for days, label, icon in BADGE_THRESHOLDS
    ]
