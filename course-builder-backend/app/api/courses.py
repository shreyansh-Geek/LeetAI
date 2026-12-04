from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from app.core.security import get_current_user
from app.repositories.course_repository import CourseRepository
from app.services.materials_service import generate_module_materials
from app.services.qdrant_rag_service import index_module_notes_in_qdrant

router = APIRouter(prefix="/courses", tags=["Courses"])
course_repo = CourseRepository()


class ModuleProgressRequest(BaseModel):
    completed: bool


@router.get("")
async def get_my_courses(current_user: dict = Depends(get_current_user)):
    courses = await course_repo.get_courses_by_user(str(current_user["_id"]))
    return {"courses": courses}


@router.get("/{course_id}")
async def get_course_by_id(
    course_id: str,
    current_user: dict = Depends(get_current_user),
):
    course = await course_repo.get_course_by_id(course_id, str(current_user["_id"]))
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


@router.patch("/{course_id}/modules/{module_index}/progress")
async def update_module_progress(
    course_id: str,
    module_index: int,
    req: ModuleProgressRequest,
    current_user: dict = Depends(get_current_user),
):
    user_id = str(current_user["_id"])
    course = await course_repo.get_course_by_id(course_id, user_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    modules = course.get("modules") or []
    if module_index < 0 or module_index >= len(modules):
        raise HTTPException(status_code=404, detail="Module not found")

    ok = await course_repo.toggle_module_completion(
        course_id, user_id, module_index, req.completed
    )
    if not ok:
        raise HTTPException(status_code=404, detail="Course not found")

    return {"module_index": module_index, "completed": req.completed}


@router.post("/{course_id}/modules/{module_index}/materials")
async def get_or_generate_module_materials(
    course_id: str,
    module_index: int,
    regenerate: bool = Query(default=False),
    current_user: dict = Depends(get_current_user),
):
    user_id = str(current_user["_id"])
    course = await course_repo.get_course_by_id(course_id, user_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    modules = course.get("modules") or []
    if module_index < 0 or module_index >= len(modules):
        raise HTTPException(status_code=404, detail="Module not found")

    existing = modules[module_index].get("materials")
    if existing and not regenerate:
        return {"materials": existing, "cached": True}

    materials = await generate_module_materials(course, module_index)
    saved = await course_repo.save_module_materials(
        course_id, user_id, module_index, materials
    )

    try:
        await index_module_notes_in_qdrant(
            course_id=course_id,
            module_index=module_index,
            module_title=modules[module_index].get("title", f"Module {module_index + 1}"),
            materials=saved or materials,
        )
    except Exception:
        pass

    return {"materials": saved or materials, "cached": False}