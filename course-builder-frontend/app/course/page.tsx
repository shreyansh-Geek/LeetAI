"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCourseBuildStore } from "./store/useCourseBuildStore";
import { CourseLayout } from "./components/CourseLayout";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function CoursePage() {
  const { token, hydrated: authHydrated } = useRequireAuth();
  const router = useRouter();
  const { status, course, hydrated: courseHydrated, loadCourseById } =
    useCourseBuildStore();

  useEffect(() => {
    if (!authHydrated || !courseHydrated || !token) return;

    const urlId =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("id")
        : null;

    if (urlId) {
      const isBuilding =
        status === "loading" ||
        status === "planning" ||
        status === "planning_complete" ||
        status === "youtube" ||
        status === "youtube_complete" ||
        status === "ranking" ||
        status === "finalizing" ||
        status === "indexing";

      if ((!course || course.id !== urlId) && !isBuilding) {
        loadCourseById(urlId);
      }
      return;
    }

    if (status === "idle") {
      router.replace("/chat");
    }
  }, [authHydrated, courseHydrated, token, status, course, loadCourseById, router]);

  if (!authHydrated || !courseHydrated) {
    return null;
  }

  return <CourseLayout />;
}