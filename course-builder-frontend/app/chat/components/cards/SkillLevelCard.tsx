"use client";

import { useState } from "react";
import { useChatStore } from "../../store/useChatStore";
import { SkillLevel } from "../../types/profile";
import { useProfileStore } from "../../store/useProfileStore";

export default function SkillLevelCard() {
  const updatePending = useChatStore((s) => s.updatePendingCardField);
  const completeCard = useChatStore((s) => s.completeCardAndSubmit);
  const topic = useProfileStore((s) => s.profile.topic) || "this topic";

  const [submitted, setSubmitted] = useState(false);

  const options = [
    {
      label: "Absolute Beginner",
      value: "absolute-beginner",
      description: `New to ${topic}. Starting from scratch.`,
    },
    {
      label: "Beginner",
      value: "beginner",
      description: "Know basics but not confident yet.",
    },
    {
      label: "Intermediate",
      value: "intermediate",
      description: "Comfortable coding, solved some problems.",
    },
    {
      label: "Advanced",
      value: "advanced",
      description: "Strong foundation, looking for depth.",
    },
  ];

  function handleSelect(level: SkillLevel) {
    if (submitted) return;
    setSubmitted(true);
    updatePending("skillLevel", level);
    completeCard();
  }

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-4">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
          PREFERENCE // SKILL LEVEL
        </span>
        <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
          Where are you right now with {topic}?
        </h3>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {options.map((opt) => (
          <button
            key={opt.value}
            disabled={submitted}
            onClick={() => handleSelect(opt.value as SkillLevel)}
            className={`text-left px-4 py-3.5 rounded-xl border transition-all ${
              submitted
                ? "bg-[#111110] border-[#2A2925] text-[#6F6C64] cursor-not-allowed"
                : "bg-[#111110] border-[#2A2925] text-[#F3EFE6] hover:border-[#E8C547] hover:bg-[#1C1C18]"
            }`}
          >
            <div className="text-sm font-semibold">{opt.label}</div>
            <div className="text-xs mt-1 text-[#9E9A90]">{opt.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
