"use client";

import { useMemo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { useCourseBuildStore } from "../../store/useCourseBuildStore";

const stepList = [
  {
    key: "planning",
    title: "Planning your roadmap",
    desc: "Designing modules and learning outcomes tailored to your goals…",
  },
  {
    key: "youtube",
    title: "Fetching videos",
    desc: "Searching YouTube Data API v3 for targeted tutorials…",
  },
  {
    key: "ranking",
    title: "Ranking & scoring",
    desc: "Matching relevance, duration fit, and channel preferences…",
  },
  {
    key: "finalizing",
    title: "Finalizing course",
    desc: "Assembling modules, descriptions, and global playlist…",
  },
  {
    key: "indexing",
    title: "Indexing for AI Tutor",
    desc: "Embedding video transcripts into Qdrant Cloud…",
  },
];

const progressRanges: Record<string, [number, number]> = {
  planning: [5, 22],
  planning_complete: [22, 28],
  youtube: [28, 52],
  youtube_complete: [52, 58],
  ranking: [58, 72],
  finalizing: [72, 88],
  indexing: [88, 97],
  success: [100, 100],
};

export function LoadingState() {
  const status = useCourseBuildStore((s) => s.status);
  const [smooth, setSmooth] = useState(5);

  const normalizedStatus =
    status === "planning_complete"
      ? "planning"
      : status === "youtube_complete"
      ? "youtube"
      : status;

  const stepIndex = useMemo(() => {
    const idx = stepList.findIndex((s) => s.key === normalizedStatus);
    return idx >= 0 ? idx : 0;
  }, [normalizedStatus]);

  useEffect(() => {
    const curKey = status === "loading" ? "planning" : status;
    const [min, max] = progressRanges[curKey] || [5, 18];

    const interval = setInterval(() => {
      setSmooth((p) => {
        if (p < min) return min;
        if (p < max) return p + 0.5;
        return p;
      });
    }, 60);

    return () => clearInterval(interval);
  }, [status]);

  const progress = Math.min(Math.round(smooth), 100);

  return (
    <div className="h-full min-h-screen flex items-center justify-center px-4 bg-[#0E0E0D] bg-grid-subtle">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-xl tactile-card rounded-2xl p-7 sm:p-8"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
            SSE STREAM // COURSE ARCHITECT
          </span>
          <span className="font-mono text-xs font-bold text-[#24CFA6]">
            {progress}%
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold text-[#F3EFE6]">
          Building your course…
        </h2>
        <p className="text-[#9E9A90] text-xs mt-1">
          Streaming live progress from FastAPI, Gemini, YouTube API &amp; Qdrant.
        </p>

        {/* Progress Bar */}
        <div className="w-full mt-5 h-2 rounded-full bg-[#111110] border border-[#2A2925] overflow-hidden">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.2 }}
            className="h-full bg-[#E8C547] rounded-full"
          />
        </div>

        {/* Steps */}
        <div className="mt-7 space-y-3.5">
          {stepList.map((step, idx) => {
            const active = idx === stepIndex;
            const done = idx < stepIndex;

            return (
              <div
                key={step.key}
                className={`flex items-start gap-3 rounded-xl px-3.5 py-2.5 border transition ${
                  active
                    ? "bg-[#1C1C19] border-[#E8C547]/60"
                    : done
                    ? "bg-[#111110] border-[#24CFA6]/30"
                    : "bg-[#111110]/50 border-[#2A2925]/60 opacity-60"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {done ? (
                    <div className="w-4 h-4 rounded-full bg-[#24CFA6] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-[#111110] stroke-[3]" />
                    </div>
                  ) : active ? (
                    <Loader2 className="w-4 h-4 text-[#E8C547] animate-spin" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-[#4A473F]" />
                  )}
                </div>

                <div>
                  <p
                    className={`text-xs font-semibold ${
                      active
                        ? "text-[#E8C547]"
                        : done
                        ? "text-[#24CFA6]"
                        : "text-[#9E9A90]"
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-[11px] text-[#8E8A80] mt-0.5">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
