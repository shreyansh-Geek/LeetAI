"use client";

import { useState } from "react";
import { useChatStore } from "../../store/useChatStore";
import { GoalType } from "../../types/profile";

export default function GoalCard() {
  const updatePending = useChatStore((s) => s.updatePendingCardField);
  const completeCard = useChatStore((s) => s.completeCardAndSubmit);

  const [goalType, setGoalType] = useState<GoalType | null>(null);
  const [localDetail, setLocalDetail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const options: { label: string; value: GoalType }[] = [
    { label: "Get a job / internship", value: "job" },
    { label: "Build projects", value: "projects" },
    { label: "College / exams", value: "college" },
    { label: "Freelance", value: "freelance" },
    { label: "Startup / product", value: "startup" },
    { label: "Learn as a hobby", value: "hobby" },
    { label: "Something else", value: "other" },
  ];

  async function selectPrimary(type: GoalType) {
    if (isSubmitting) return;
    setGoalType(type);
    updatePending("goalType", type);
    await Promise.resolve();
  }

  async function handleSubmit() {
    if (!goalType || isSubmitting) return;
    setIsSubmitting(true);

    if (localDetail.trim()) {
      updatePending("goalDetail", localDetail.trim());
    }

    await Promise.resolve();
    await completeCard();
  }

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-5">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
          PREFERENCE // TARGET GOAL
        </span>
        <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
          What&apos;s your primary goal?
        </h3>
      </div>

      <div className="grid gap-2.5 md:grid-cols-2">
        {options.map((opt) => {
          const active = goalType === opt.value;
          return (
            <button
              key={opt.value}
              disabled={isSubmitting}
              onClick={() => selectPrimary(opt.value)}
              className={`rounded-xl px-4 py-3 text-left text-xs font-medium transition border ${
                active
                  ? "bg-[#E8C547] border-black text-[#111110] font-bold shadow-[2px_2px_0px_#2A2925]"
                  : "bg-[#111110] border-[#2A2925] text-[#D6D1C7] hover:border-[#4A473F] hover:text-[#F3EFE6]"
              } disabled:opacity-50`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-1.5">
          Add more detail (optional)
        </label>
        <input
          value={localDetail}
          onChange={(e) => setLocalDetail(e.target.value)}
          placeholder="e.g. Crack SDE internship in 6 months"
          className="w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F3EFE6] bg-[#111110] border border-[#2A2925] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547] transition"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!goalType || isSubmitting}
        className="w-full px-4 py-2.5 rounded-xl text-xs font-bold bg-[#E8C547] text-[#111110] border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] transition disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Saving..." : "Continue"}
      </button>
    </div>
  );
}
