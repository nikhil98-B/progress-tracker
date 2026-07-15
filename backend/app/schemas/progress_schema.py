from pydantic import BaseModel


class ToggleTaskCompletion(BaseModel):
    taskId: str
    date: str  # "YYYY-MM-DD"
    completed: bool


class DailyProgressOut(BaseModel):
    date: str
    tasksCompleted: int
    totalTasks: int
    completionRatio: float
    completedTaskIds: list[str] = []


class HeatmapDay(BaseModel):
    date: str
    count: int          # tasks completed that day
    level: int           # 0-4 intensity level for coloring


class AnalyticsOut(BaseModel):
    currentStreak: int
    longestStreak: int
    weeklyProgress: float       # % of this week's goals completed
    monthlyConsistency: float   # % of days active in last 30 days
    weeklyGoalCompletions: int
    weeklyGoalTarget: int
