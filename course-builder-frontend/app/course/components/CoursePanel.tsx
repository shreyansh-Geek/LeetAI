"use client";

import { useCourseBuildStore } from "../store/useCourseBuildStore";
import { LoadingState } from "./status/LoadingState";
import { ErrorState } from "./status/ErrorState";
import { CourseViewer } from "./CourseViewer";
import { CourseHeader } from "./layout/CourseHeader";

export default function CoursePanel() {
  const { status, error, course } = useCourseBuildStore();

  const isBuilding =
    status === "loading" ||
    status === "planning" ||
    status === "planning_complete" ||
    status === "youtube" ||
    status === "youtube_complete" ||
    status === "ranking" ||
    status === "finalizing" ||
    status === "indexing";

  if (isBuilding) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-[#0E0E0D]">
        <LoadingState />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="h-full w-full flex items-center justify-center bg-[#0E0E0D]">
        <ErrorState message={error || "Something went wrong."} />
      </div>
    );
  }

  if (!course || status === "idle") {
    return (
      <div className="h-full w-full flex items-center justify-center bg-[#0E0E0D]">
        <div className="max-w-md text-center text-[#D6D1C7] px-6">
          <h2 className="font-display text-xl font-bold mb-2">
            Your course will appear here
          </h2>
          <p className="text-sm text-[#9E9A90]">
            Complete the onboarding, confirm your summary, and click{" "}
            <span className="text-[#E8C547] font-semibold">
              &quot;Start Building&quot;
            </span>{" "}
            to generate your personalized roadmap.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[#0E0E0D]">
      <CourseHeader />
      <div className="flex-1 overflow-y-auto custom-scroll-sm">
        <CourseViewer />
      </div>
    </div>
  );
}
