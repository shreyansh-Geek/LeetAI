"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { SplitPane } from "./layout/SplitPane";
import { CourseHeader } from "./layout/CourseHeader";
import { CourseSidebar } from "./layout/CourseSidebar";
import { useCourseBuildStore } from "../store/useCourseBuildStore";
import { LoadingState } from "./status/LoadingState";
import { ErrorState } from "./status/ErrorState";
import { CourseViewer } from "./CourseViewer";
import { TutorDrawer } from "./tutor/TutorDrawer";

export function CourseLayout() {
  const { status, error } = useCourseBuildStore();

  let rightPane: React.ReactNode;
  let leftPane: React.ReactNode = null;

  const isBuilding =
    status === "loading" ||
    status === "planning" ||
    status === "planning_complete" ||
    status === "youtube" ||
    status === "youtube_complete" ||
    status === "ranking" ||
    status === "finalizing" ||
    status === "indexing";

  if (status === "fetching") {
    rightPane = (
      <div className="min-h-screen bg-[#0E0E0D] bg-grid-subtle flex flex-col items-center justify-center gap-3 px-4">
        <div className="tactile-card rounded-2xl px-8 py-6 flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 text-[#E8C547] animate-spin" />
          <p className="font-display text-base font-bold text-[#F3EFE6]">
            Loading your saved course…
          </p>
          <span className="font-mono text-[11px] text-[#9E9A90]">
            FETCHING ROADMAP &amp; MODULES
          </span>
        </div>
      </div>
    );
  } else if (isBuilding) {
    rightPane = <LoadingState />;
  } else if (status === "error") {
    rightPane = <ErrorState message={error || "Something went wrong"} />;
  } else if (status === "success") {
    leftPane = <CourseSidebar />;

    rightPane = (
      <div className="flex flex-col h-full min-h-0">
        <CourseHeader />
        <div className="flex-1 overflow-y-auto custom-scroll-sm bg-[#0E0E0D] bg-grid-subtle">
          <CourseViewer />
        </div>
        <TutorDrawer />
      </div>
    );
  } else {
    rightPane = (
      <div className="p-8 text-[#9E9A90] text-sm">
        Your course will appear here once you start building.
      </div>
    );
  }

  return <SplitPane left={leftPane} right={rightPane} />;
}
