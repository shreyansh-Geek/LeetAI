"use client";

import { useCourseStore } from "../../store/useCourseStore";
import { useCourseBuildStore } from "../../store/useCourseBuildStore";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function CourseHeader() {
  const router = useRouter();

  const { sidebarOpen, toggleSidebar, toggleTutor } = useCourseStore();
  const { reset, course } = useCourseBuildStore();

  const courseTitle = course?.title?.trim() || "Your Learning Roadmap";

  return (
    <header className="w-full h-14 border-b border-[#2A2925] bg-[#121210]/95 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20 shrink-0 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => {
            reset();
            router.push("/chat");
          }}
          className="w-8 h-8 rounded-lg border border-[#2A2925] bg-[#161614] flex items-center justify-center text-[#A19D94] hover:text-[#F3EFE6] hover:border-[#4A473F] transition shrink-0"
          aria-label="Back to chat"
          title="New Roadmap"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display font-bold text-[#F3EFE6] text-sm sm:text-base truncate">
            {courseTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <Link
          href="/my-courses"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#161614] px-3 py-1.5 text-xs font-medium text-[#A19D94] hover:border-[#4A473F] hover:text-[#F3EFE6] transition"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#E8C547]" />
          My Courses
        </Link>

        <button
          onClick={toggleTutor}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#24CFA6] text-[#111110] text-xs font-bold border border-black shadow-[2px_2px_0px_#2A2925] hover:bg-[#2be0b5] transition"
        >
          <Bot className="w-4 h-4" />
          <span>Ask AI Tutor</span>
        </button>

        <button
          onClick={toggleSidebar}
          className="w-8 h-8 rounded-lg border border-[#2A2925] bg-[#161614] flex items-center justify-center text-[#A19D94] hover:text-[#F3EFE6] hover:border-[#4A473F] transition"
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          title={sidebarOpen ? "Collapse modules" : "Show modules"}
        >
          {sidebarOpen ? (
            <PanelLeftClose className="w-4 h-4" />
          ) : (
            <PanelLeftOpen className="w-4 h-4" />
          )}
        </button>
      </div>
    </header>
  );
}
