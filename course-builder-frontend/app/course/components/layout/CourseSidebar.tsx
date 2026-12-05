"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Terminal } from "lucide-react";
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
    <aside className="w-full h-full bg-[#121210] overflow-y-auto custom-scroll-sm flex flex-col">
      {/* Sticky header + progress */}
      <div className="sticky top-0 bg-[#121210] z-10 pb-3.5 pt-4 px-4 border-b border-[#2A2925]">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#E8C547] border border-black flex items-center justify-center">
              <Terminal className="w-3.5 h-3.5 text-[#111110] stroke-[2.5]" />
            </div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#F3EFE6]">
              CURRICULUM
            </span>
          </div>

          <span className="font-mono text-[11px] text-[#24CFA6] font-semibold">
            {doneCount}/{total} ({pct}%)
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#1D1D1A] border border-[#2A2925] overflow-hidden">
          <div
            className="h-full bg-[#24CFA6] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Module List */}
      <div className="p-3 space-y-1.5">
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
                "flex items-start justify-between gap-2.5 w-full text-left px-3 py-2.5 rounded-xl border transition-all",
                "focus:outline-none focus:ring-1 focus:ring-[#E8C547]/60",
                active
                  ? "bg-[#E8C547] border-black text-[#111110] shadow-[3px_3px_0px_#2A2925]"
                  : "bg-[#161614] border-[#2A2925] text-[#D6D1C7] hover:bg-[#1D1D1A] hover:border-[#3D3B34]"
              )}
            >
              <div className="flex items-start gap-2 min-w-0">
                <span
                  className={cn(
                    "font-mono text-[11px] mt-0.5 shrink-0",
                    active ? "text-[#111110]/80 font-bold" : "text-[#7C786F]"
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "text-xs leading-snug",
                    active ? "font-bold text-[#111110]" : "font-medium"
                  )}
                >
                  {m.title}
                </span>
              </div>

              {m.completed && (
                <CheckCircle2
                  className={cn(
                    "w-4 h-4 shrink-0 mt-0.5",
                    active ? "text-[#111110]" : "text-[#24CFA6]"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
