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
  PlayCircle,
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
    <div className="bg-[#111] border border-[#1f1f1f] rounded-xl p-5 shadow-md transition hover:border-[#24CFA6]/40">
      {/* HEADER */}
      <div
        className="flex justify-between items-start gap-3 cursor-pointer"
        onClick={() => setActiveModule(moduleIdx)}
      >
        <div>
          <h3 className="text-lg font-semibold text-white">
            {index}. {module.title}
          </h3>
          <p className="text-sm text-gray-400 mt-1">{module.duration}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {resolvedCourseId && (
            <button
              type="button"
              onClick={handleToggleComplete}
              disabled={savingProgress}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                completed
                  ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                  : "bg-[#161616] border-[#262626] text-gray-300 hover:border-[#24CFA6]/40 hover:text-white"
              }`}
            >
              {completed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-gray-400" />
              )}
              {completed ? "Completed" : "Mark Complete"}
            </button>
          )}

          {open ? (
            <ChevronUp className="text-gray-300" />
          ) : (
            <ChevronDown className="text-gray-300" />
          )}
        </div>
      </div>

      {/* DESCRIPTION */}
      <p className="text-gray-300 mt-3 text-sm leading-relaxed">
        {module.description}
      </p>

      {/* OUTCOMES */}
      <ul className="mt-3 text-gray-400 text-sm list-disc list-inside space-y-1">
        {module.outcomes?.map((o, i) => (
          <li key={i}>{o}</li>
        ))}
      </ul>

      {/* EXPAND SECTION */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="module-content"
            className="mt-4"
            variants={fadeSlide}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
          >
            <h4 className="text-white font-medium mb-2 flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-[#24CFA6]" />
              Videos
            </h4>

            <ModuleVideoList videos={module.videos} />

            <StudyMaterialsPanel
              key={`${resolvedCourseId}-${moduleIdx}`}
              courseId={resolvedCourseId}
              moduleIndex={moduleIdx}
              materials={module.materials}
            />

            <motion.div layout transition={{ duration: 0.3 }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}