"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { useCourseBuildStore } from "../../store/useCourseBuildStore";
import { useCourseStore } from "../../store/useCourseStore";
import { cn } from "@/Lib/utils";

export function CourseSidebar() {
  const { course } = useCourseBuildStore();
  const { activeModuleIndex, setActiveModule } = useCourseStore();

  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const activeEl = itemRefs.current[activeModuleIndex];
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activeModuleIndex]);

  if (!course) return null;

  const total = course.modules?.length || 0;
  const doneCount = (course.modules || []).filter((m) => m.completed).length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <aside
      className="
        w-full h-full bg-[#0d0d0d]
        border-r border-[#1f1f1f]
        overflow-y-auto custom-scroll-sm
        flex flex-col
      "
    >
      {/* Sticky header + progress */}
      <div className="sticky top-0 bg-[#0d0d0d] z-10 pb-3 pt-3 px-4 border-b border-[#1a1a1a] mb-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#24CFA6]">Modules</h2>
          <span className="text-xs text-gray-400">
            {doneCount}/{total} ({pct}%)
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-[#1a1a1a] overflow-hidden">
          <div
            className="h-full bg-[#24CFA6] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Module List */}
      <div className="px-4 space-y-2 pb-6">
        {course?.modules?.map((m, i) => {
          const active = i === activeModuleIndex;

          return (
            <button
              key={i}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              onClick={() => setActiveModule(i)}
              className={cn(
                "flex items-start justify-between gap-2 w-full text-left px-3 py-2 rounded-md border transition relative",
                "focus:outline-none focus:ring-2 focus:ring-[#24CFA6]/60",
                "hover:-translate-y-px hover:shadow-lg hover:shadow-[#24CFA6]/10",
                active
                  ? "bg-[#151515] border-[#24CFA6] text-white shadow-[0_0_10px_#24CFA6]/30"
                  : "bg-[#0f0f0f] border-[#1f1f1f] text-gray-300 hover:bg-[#151515] hover:border-[#24CFA6]/40"
              )}
            >
              {active && (
                <span className="absolute inset-0 rounded-md animate-pulse bg-[#24CFA6]/5 pointer-events-none" />
              )}

              <span className="text-sm leading-snug">
                {i + 1}. {m.title}
              </span>

              {m.completed && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}