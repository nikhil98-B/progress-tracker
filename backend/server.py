"""
Progress Tracker API — FastAPI entrypoint.
Run with:  uvicorn server:app --reload --port 8000
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_indexes
from app.routes import auth_routes, task_routes, progress_routes, analytics_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_indexes()
    yield


app = FastAPI(title="Progress Tracker API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(task_routes.router)
app.include_router(progress_routes.router)
app.include_router(analytics_routes.router)


@app.get("/")
async def root():
    return {"status": "ok", "service": "progress-tracker-api"}
