"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useCourseBuildStore } from "./store/useCourseBuildStore";
import { CourseLayout } from "./components/CourseLayout";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function CoursePage() {
  const { token, hydrated: authHydrated, isAuthenticated } = useRequireAuth();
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
      const isBusy =
        status === "fetching" ||
        status === "loading" ||
        status === "planning" ||
        status === "planning_complete" ||
        status === "youtube" ||
        status === "youtube_complete" ||
        status === "ranking" ||
        status === "finalizing" ||
        status === "indexing" ||
        status === "error";

      if ((!course || course.id !== urlId) && !isBusy) {
        loadCourseById(urlId);
      }
      return;
    }

    if (status === "idle") {
      router.replace("/chat");
    }
  }, [authHydrated, courseHydrated, token, status, course, loadCourseById, router]);

  if (!authHydrated || !courseHydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0E0E0D] bg-grid-subtle flex flex-col items-center justify-center gap-3 text-[#F3EFE6]">
        <Loader2 className="w-7 h-7 text-[#E8C547] animate-spin" />
        <span className="font-mono text-xs text-[#9E9A90]">
          PREPARING STUDIO…
        </span>
      </div>
    );
  }

  return <CourseLayout />;
}
