"use client";

import { useCourseStore } from "../../store/useCourseStore";
import { useCourseBuildStore } from "../../store/useCourseBuildStore";
import {
  ArrowLeftCircle,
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
    <header className="w-full h-14 border-b border-[#1f1f1f] bg-[#0d0d0d] flex items-center justify-between px-5 sticky top-0 z-20">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => {
            reset();
            router.push("/chat");
          }}
          className="text-gray-300 hover:text-white transition shrink-0"
          aria-label="Back to chat"
        >
          <ArrowLeftCircle className="w-6 h-6" />
        </button>

        <h1 className="font-semibold text-white text-lg truncate">
          {courseTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <Link
          href="/my-courses"
          className="text-xs text-gray-400 hover:text-white transition hidden sm:inline"
        >
          My Courses
        </Link>

        <button
          onClick={toggleTutor}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#24CFA6] text-black text-xs font-semibold hover:bg-[#1fb893] transition"
        >
          <Bot className="w-4 h-4" />
          Ask AI Tutor
        </button>

        <button
          onClick={toggleSidebar}
          className="text-gray-400 hover:text-white transition"
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? (
            <PanelLeftClose className="w-5 h-5" />
          ) : (
            <PanelLeftOpen className="w-5 h-5" />
          )}
        </button>
      </div>
    </header>
  );
}