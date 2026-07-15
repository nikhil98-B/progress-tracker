from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    icon: str = "✅"          # small emoji/icon shown on the task card
    goalPerWeek: int = 7      # how many days/week the user wants to hit this


class TaskUpdate(BaseModel):
    title: str | None = None
    icon: str | None = None
    goalPerWeek: int | None = None
    isActive: bool | None = None


class TaskOut(BaseModel):
    id: str
    userId: str
    title: str
    icon: str
    goalPerWeek: int
    isActive: bool
    createdAt: str
