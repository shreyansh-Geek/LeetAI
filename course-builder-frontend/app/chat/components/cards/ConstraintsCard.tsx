"use client";

import { useState } from "react";
import { useChatStore } from "../../store/useChatStore";
import ToggleRow from "../ToggleRow";

export default function ConstraintsCard() {
  const updatePending = useChatStore((s) => s.updatePendingCardField);
  const completeCard = useChatStore((s) => s.completeCardAndSubmit);

  const [lang, setLang] = useState("");
  const [needsSubs, setNeedsSubs] = useState<boolean | null>(null);
  const [hardware, setHardware] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function canSubmit() {
    return lang.trim() !== "" && needsSubs !== null;
  }

  async function handleSubmit() {
    if (!canSubmit() || isSubmitting) return;

    setIsSubmitting(true);

    updatePending("language", lang.trim());
    updatePending("needsSubtitles", needsSubs);

    if (hardware.trim()) {
      updatePending("hardwareConstraints", hardware.trim());
    }

    await Promise.resolve();
    await completeCard();
  }

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-5">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
          PREFERENCE // ACCESSIBILITY
        </span>
        <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
          Constraints &amp; Accessibility
        </h3>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-1.5">
          Preferred Language (required)
        </label>
        <input
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          placeholder="e.g., English, Hinglish"
          className="w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F3EFE6] bg-[#111110] border border-[#2A2925] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547]"
        />
      </div>

      <ToggleRow
        label="Do you need subtitles? (required)"
        value={needsSubs}
        onChange={(v) => setNeedsSubs(v)}
      />

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-1.5">
          Hardware constraints (optional)
        </label>
        <textarea
          value={hardware}
          onChange={(e) => setHardware(e.target.value)}
          placeholder="e.g., Low-end laptop, slow internet"
          className="w-full min-h-[80px] px-3.5 py-2.5 rounded-xl text-sm text-[#F3EFE6] bg-[#111110] border border-[#2A2925] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547]"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!canSubmit() || isSubmitting}
        className="w-full px-4 py-2.5 rounded-xl text-xs font-bold bg-[#E8C547] text-[#111110] border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] transition disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Saving..." : "Continue"}
      </button>
    </div>
  );
}
