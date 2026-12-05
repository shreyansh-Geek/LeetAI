"use client";

import { useState } from "react";
import { useChatStore } from "../../store/useChatStore";
import { LearningStyle, VideoLengthPreference } from "../../types/profile";
import ToggleRow from "../ToggleRow";

export default function LearningStyleCard() {
  const updatePending = useChatStore((s) => s.updatePendingCardField);
  const completeCard = useChatStore((s) => s.completeCardAndSubmit);

  const [localState, setLocalState] = useState<{
    learningStyle: LearningStyle | null;
    videoLength: VideoLengthPreference | null;
    wantsQuizzes: boolean | null;
    wantsProjects: boolean | null;
  }>({
    learningStyle: null,
    videoLength: null,
    wantsQuizzes: null,
    wantsProjects: null,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const learningOptions: LearningStyle[] = [
    "project-first",
    "theory-first",
    "balanced",
  ];

  const lengthOptions: VideoLengthPreference[] = ["short", "long", "mixed"];

  function allFilled(nextState = localState) {
    return (
      nextState.learningStyle &&
      nextState.videoLength &&
      nextState.wantsQuizzes !== null &&
      nextState.wantsProjects !== null
    );
  }

  async function setField<K extends keyof typeof localState>(
    key: K,
    value: (typeof localState)[K]
  ) {
    if (isSubmitting) return;
    if (localState[key] !== null) return;

    const nextState = { ...localState, [key]: value };

    setLocalState(nextState);
    updatePending(key, value);

    await Promise.resolve();

    if (allFilled(nextState)) {
      setIsSubmitting(true);
      await completeCard();
    }
  }

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-5">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
          PREFERENCE // FORMAT
        </span>
        <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
          Learning Style &amp; Preferences
        </h3>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-2">
          Learning Style
        </label>
        <div className="grid md:grid-cols-3 gap-2.5">
          {learningOptions.map((opt) => {
            const active = localState.learningStyle === opt;
            return (
              <button
                key={opt}
                disabled={localState.learningStyle !== null || isSubmitting}
                onClick={() => setField("learningStyle", opt)}
                className={`px-4 py-2.5 rounded-xl border text-xs font-medium capitalize transition ${
                  active
                    ? "bg-[#E8C547] border-black text-[#111110] font-bold"
                    : "bg-[#111110] border-[#2A2925] text-[#D6D1C7] hover:border-[#4A473F] disabled:opacity-45"
                }`}
              >
                {opt.replace("-", " ")}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-2">
          Video Length Preference
        </label>
        <div className="flex flex-wrap gap-2.5">
          {lengthOptions.map((opt) => {
            const active = localState.videoLength === opt;
            return (
              <button
                key={opt}
                disabled={localState.videoLength !== null || isSubmitting}
                onClick={() => setField("videoLength", opt)}
                className={`rounded-lg px-4 py-1.5 text-xs font-medium capitalize border transition ${
                  active
                    ? "bg-[#24CFA6] border-[#24CFA6] text-[#111110] font-bold"
                    : "bg-[#111110] border-[#2A2925] text-[#D6D1C7] hover:border-[#4A473F] disabled:opacity-45"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <ToggleRow
          label="Include quizzes"
          value={localState.wantsQuizzes}
          disabled={localState.wantsQuizzes !== null || isSubmitting}
          onChange={(v) => setField("wantsQuizzes", v)}
        />

        <ToggleRow
          label="Include mini projects"
          value={localState.wantsProjects}
          disabled={localState.wantsProjects !== null || isSubmitting}
          onChange={(v) => setField("wantsProjects", v)}
        />
      </div>
    </div>
  );
}
