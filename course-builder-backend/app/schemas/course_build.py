from typing import List, Optional
from pydantic import BaseModel
from app.schemas.profile import Profile


class ModuleVideo(BaseModel):
    title: str
    url: str
    whyChosen: str


class FlashcardItem(BaseModel):
    front: str
    back: str


class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correctIndex: int
    explanation: str


class ModuleAssignment(BaseModel):
    title: str
    description: str
    deliverables: List[str]
    estimatedTime: str = ""


class ModuleMaterials(BaseModel):
    summary: str
    notes: str
    flashcards: List[FlashcardItem] = []
    quiz: List[QuizQuestion] = []
    assignment: Optional[ModuleAssignment] = None
    generated_at: Optional[str] = None


class CourseModule(BaseModel):
    title: str
    description: str
    duration: str
    outcomes: List[str]
    videos: List[ModuleVideo]
    materials: Optional[ModuleMaterials] = None
    completed: Optional[bool] = False


class PlaylistItem(BaseModel):
    title: str
    url: str
    channel: str
    duration: str


class CourseMetadata(BaseModel):
    totalTime: str
    difficultyCurve: str
    version: str = "v1"


class CourseBuildRequest(BaseModel):
    profile: Profile
    userSummary: Optional[str] = None


class CourseBuildResponse(BaseModel):
    id: Optional[str] = None
    user_id: Optional[str] = None
    created_at: Optional[str] = None
    title: Optional[str] = None
    summary: str
    modules: List[CourseModule]
    playlist: List[PlaylistItem]
    metadata: CourseMetadata
    rag_indexed: Optional[bool] = False