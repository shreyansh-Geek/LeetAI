"use client";

import { useState } from "react";
import { useChatStore } from "../../store/useChatStore";
import { StructurePreference } from "../../types/profile";

export default function MotivationCard() {
  const updatePending = useChatStore((s) => s.updatePendingCardField);
  const completeCard = useChatStore((s) => s.completeCardAndSubmit);

  const [mot, setMot] = useState("");
  const [structure, setStructure] = useState<StructurePreference | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function allFilled() {
    return mot.trim() !== "" && structure !== null;
  }

  async function trySubmit() {
    if (!allFilled() || isSubmitting) return;

    const parsed = Number(mot);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 10) return;

    setIsSubmitting(true);

    updatePending("motivation", parsed);
    updatePending("structurePreference", structure!);

    await Promise.resolve();
    await completeCard();
  }

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-5">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
          PREFERENCE // PACE
        </span>
        <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
          Motivation &amp; Learning Structure
        </h3>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-1.5">
          Motivation (1–10)
        </label>
        <input
          type="number"
          min={1}
          max={10}
          value={mot}
          onChange={(e) => setMot(e.target.value)}
          placeholder="e.g. 8"
          className="w-full px-3.5 py-2.5 rounded-xl text-sm text-[#F3EFE6] bg-[#111110] border border-[#2A2925] outline-none placeholder:text-[#6F6C64] focus:border-[#E8C547]"
        />
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-2">
          Preferred learning structure
        </label>

        <div className="grid grid-cols-2 gap-3">
          {["strict", "flexible"].map((opt) => (
            <button
              key={opt}
              disabled={isSubmitting}
              onClick={() => setStructure(opt as StructurePreference)}
              className={`px-3.5 py-2.5 text-xs font-medium rounded-xl border transition ${
                structure === opt
                  ? "bg-[#E8C547] text-[#111110] border-black font-bold shadow-[2px_2px_0px_#2A2925]"
                  : "bg-[#111110] border-[#2A2925] text-[#D6D1C7] hover:border-[#4A473F]"
              }`}
            >
              {opt === "strict" ? "Strict / disciplined" : "Flexible / relaxed"}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={trySubmit}
        disabled={!allFilled() || isSubmitting}
        className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#E8C547] text-[#111110] border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] transition disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
      >
        {isSubmitting ? "Saving..." : "Continue"}
      </button>
    </div>
  );
}
