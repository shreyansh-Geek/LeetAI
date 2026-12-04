from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, chat, course_build, health, courses, tutor
from app.core.logging import setup_logging

setup_logging()

app = FastAPI(title="LeetAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(course_build.router)
app.include_router(courses.router)
app.include_router(tutor.router)
app.include_router(health.router, prefix="/health")


@app.get("/")
async def root():
    return {"message": "LeetAI backend is running"}