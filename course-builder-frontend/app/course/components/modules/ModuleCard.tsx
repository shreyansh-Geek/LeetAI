"use client";

import { useState } from "react";
import { useCourseStore } from "../../store/useCourseStore";
import { useCourseBuildStore } from "../../store/useCourseBuildStore";
import { updateModuleProgress } from "../../utils/api";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  PlayCircle,
  Target,
} from "lucide-react";
import { CourseModule } from "../../types/module";
import { ModuleVideoList } from "./ModuleVideoList";
import { StudyMaterialsPanel } from "./StudyMaterialsPanel";
import { motion, AnimatePresence } from "framer-motion";
import { fadeSlide } from "../animations/fadeSlide";

interface ModuleCardProps {
  courseId?: string;
  module: CourseModule;
  index: number;
  forceOpen?: boolean;
}

export function ModuleCard({
  courseId,
  module,
  index,
  forceOpen,
}: ModuleCardProps) {
  const { activeModuleIndex, setActiveModule } = useCourseStore();
  const storeCourseId = useCourseBuildStore((s) => s.course?.id);
  const setModuleCompleted = useCourseBuildStore((s) => s.setModuleCompleted);
  const resolvedCourseId = courseId || storeCourseId;

  const [savingProgress, setSavingProgress] = useState(false);

  const moduleIdx = index - 1;
  const isActive = activeModuleIndex === moduleIdx;
  const open = forceOpen || isActive;
  const completed = Boolean(module.completed);

  async function handleToggleComplete(e: React.MouseEvent) {
    e.stopPropagation();
    if (!resolvedCourseId || savingProgress) return;
    const next = !completed;
    setSavingProgress(true);
    setModuleCompleted(moduleIdx, next);
    try {
      await updateModuleProgress(resolvedCourseId, moduleIdx, next);
    } catch {
      setModuleCompleted(moduleIdx, completed);
    } finally {
      setSavingProgress(false);
    }
  }

  return (
    <div className="tactile-card rounded-2xl p-6 transition">
      {/* HEADER */}
      <div
        className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 cursor-pointer"
        onClick={() => setActiveModule(moduleIdx)}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#E8C547] text-[#111110] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider">
              MODULE {String(index).padStart(2, "0")}
            </span>
            {module.duration && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#9E9A90]">
                <Clock className="w-3 h-3 text-[#7C786F]" />
                {module.duration}
              </span>
            )}
          </div>
          <h3 className="font-display text-xl font-bold text-[#F3EFE6]">
            {module.title}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {resolvedCourseId && (
            <button
              type="button"
              onClick={handleToggleComplete}
              disabled={savingProgress}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                completed
                  ? "bg-[#14221E] border-[#24CFA6]/50 text-[#24CFA6]"
                  : "bg-[#111110] border-[#2A2925] text-[#D6D1C7] hover:border-[#E8C547]/60 hover:text-[#F3EFE6]"
              }`}
            >
              {completed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#24CFA6]" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-[#7C786F]" />
              )}
              {completed ? "Completed" : "Mark Complete"}
            </button>
          )}

          {!forceOpen &&
            (open ? (
              <ChevronUp className="w-4 h-4 text-[#9E9A90]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#9E9A90]" />
            ))}
        </div>
      </div>

      {/* DESCRIPTION */}
      <p className="text-[#B8B4AB] mt-4 text-sm leading-relaxed">
        {module.description}
      </p>

      {/* OUTCOMES */}
      {module.outcomes && module.outcomes.length > 0 && (
        <div className="mt-4 rounded-xl bg-[#111110] border border-[#2A2925] p-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#24CFA6] flex items-center gap-1.5 mb-2.5">
            <Target className="w-3.5 h-3.5" />
            Learning Outcomes
          </p>
          <ul className="space-y-1.5 text-xs text-[#D6D1C7]">
            {module.outcomes.map((o, i) => (
              <li key={i} className="flex items-start gap-2 leading-relaxed">
                <span className="font-mono text-[#E8C547] text-[11px] mt-0.5">
                  →
                </span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* EXPAND SECTION */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="module-content"
            className="mt-6"
            variants={fadeSlide}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.22 }}
          >
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#F3EFE6] mb-3 flex items-center gap-2">
              <PlayCircle className="w-4 h-4 text-[#E8C547]" />
              Curated Videos ({module.videos?.length || 0})
            </h4>

            <ModuleVideoList videos={module.videos} />

            <StudyMaterialsPanel
              key={`${resolvedCourseId}-${moduleIdx}`}
              courseId={resolvedCourseId}
              moduleIndex={moduleIdx}
              materials={module.materials}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
