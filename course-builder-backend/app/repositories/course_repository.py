from datetime import datetime, timezone
from bson import ObjectId
from bson.errors import InvalidId
from app.db.database import get_db


class CourseRepository:
    def __init__(self):
        self.db = get_db()

    async def create_course(self, course_dict: dict, user_id: str):
        course_to_save = dict(course_dict)
        course_to_save["user_id"] = user_id
        course_to_save["created_at"] = datetime.now(timezone.utc).isoformat()
        course_to_save["rag_indexed"] = False

        result = await self.db.courses.insert_one(course_to_save)
        saved_course = await self.db.courses.find_one({"_id": result.inserted_id})
        return self._serialize_course(saved_course)

    async def get_courses_by_user(self, user_id: str, limit: int = 50):
        cursor = (
            self.db.courses
            .find({"user_id": user_id})
            .sort("created_at", -1)
        )
        courses = await cursor.to_list(length=limit)
        return [self._serialize_course(c) for c in courses]

    async def get_course_by_id(self, course_id: str, user_id: str):
        try:
            oid = ObjectId(course_id)
        except InvalidId:
            return None

        course = await self.db.courses.find_one({
            "_id": oid,
            "user_id": user_id,
        })
        return self._serialize_course(course) if course else None

    async def save_module_materials(
        self,
        course_id: str,
        user_id: str,
        module_index: int,
        materials: dict,
    ):
        try:
            oid = ObjectId(course_id)
        except InvalidId:
            return None

        materials_to_save = dict(materials)
        materials_to_save["generated_at"] = datetime.now(timezone.utc).isoformat()

        await self.db.courses.update_one(
            {"_id": oid, "user_id": user_id},
            {"$set": {f"modules.{module_index}.materials": materials_to_save}},
        )
        return materials_to_save

    async def toggle_module_completion(
        self,
        course_id: str,
        user_id: str,
        module_index: int,
        completed: bool,
    ):
        try:
            oid = ObjectId(course_id)
        except InvalidId:
            return False

        res = await self.db.courses.update_one(
            {"_id": oid, "user_id": user_id},
            {"$set": {f"modules.{module_index}.completed": completed}},
        )
        return res.matched_count > 0

    async def mark_course_rag_indexed(
        self,
        course_id: str,
        user_id: str,
        chunk_count: int,
    ):
        try:
            oid = ObjectId(course_id)
        except InvalidId:
            return

        await self.db.courses.update_one(
            {"_id": oid, "user_id": user_id},
            {
                "$set": {
                    "rag_indexed": True,
                    "rag_chunk_count": chunk_count,
                    "rag_indexed_at": datetime.now(timezone.utc).isoformat(),
                }
            },
        )

    def _serialize_course(self, course: dict | None):
        if not course:
            return None
        course["id"] = str(course["_id"])
        course.pop("_id", None)
        return course