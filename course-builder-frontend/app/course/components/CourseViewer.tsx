"use client";

import { ArrowLeft, ArrowRight, Clock, TrendingUp } from "lucide-react";
import { useCourseBuildStore } from "../store/useCourseBuildStore";
import { useCourseStore } from "../store/useCourseStore";
import { ModuleCard } from "./modules/ModuleCard";
import { PlaylistCard } from "./playlist/PlaylistCard";

export function CourseViewer() {
  const { course } = useCourseBuildStore();
  const { activeModuleIndex, setActiveModule } = useCourseStore();

  if (!course) return null;

  const totalModules = course.modules?.length || 0;
  const activeModule = course.modules?.[activeModuleIndex];

  return (
    <div className="max-w-5xl mx-auto p-5 sm:p-8 space-y-8 text-[#F3EFE6]">
      {/* COURSE SUMMARY & METADATA */}
      {course.summary && (
        <section className="tactile-card rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
                ROADMAP OVERVIEW
              </span>
              <h2 className="font-display text-xl font-bold text-[#F3EFE6] mt-0.5">
                Course Summary
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {course.metadata?.totalTime && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#111110] px-2.5 py-1 font-mono text-[11px] text-[#D6D1C7]">
                  <Clock className="w-3.5 h-3.5 text-[#E8C547]" />
                  {course.metadata.totalTime}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#24CFA6]/30 bg-[#14221E] px-2.5 py-1 font-mono text-[11px] text-[#24CFA6]">
                {totalModules} MODULES
              </span>
            </div>
          </div>

          <p className="text-sm text-[#B8B4AB] leading-relaxed">
            {course.summary}
          </p>

          {course.metadata?.difficultyCurve && (
            <div className="flex items-start gap-2 rounded-xl bg-[#111110] border border-[#2A2925] px-3.5 py-2.5 text-xs text-[#9E9A90]">
              <TrendingUp className="w-4 h-4 text-[#24CFA6] shrink-0 mt-0.5" />
              <span>{course.metadata.difficultyCurve}</span>
            </div>
          )}
        </section>
      )}

      {/* ACTIVE MODULE */}
      {activeModule && (
        <div className="space-y-4">
          <ModuleCard
            key={activeModuleIndex}
            courseId={course.id}
            module={activeModule}
            index={activeModuleIndex + 1}
            forceOpen
          />

          {/* Prev / Next Module Navigation */}
          {totalModules > 1 && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={activeModuleIndex === 0}
                onClick={() => setActiveModule(activeModuleIndex - 1)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2925] bg-[#161614] px-4 py-2 text-xs font-medium text-[#D6D1C7] hover:border-[#4A473F] hover:text-[#F3EFE6] transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous Module
              </button>

              <span className="font-mono text-[11px] text-[#7C786F]">
                MODULE {activeModuleIndex + 1} OF {totalModules}
              </span>

              <button
                type="button"
                disabled={activeModuleIndex >= totalModules - 1}
                onClick={() => setActiveModule(activeModuleIndex + 1)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2A2925] bg-[#161614] px-4 py-2 text-xs font-medium text-[#D6D1C7] hover:border-[#E8C547]/60 hover:text-[#E8C547] transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next Module
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* PLAYLIST */}
      {course.playlist && <PlaylistCard playlist={course.playlist} />}
    </div>
  );
}
