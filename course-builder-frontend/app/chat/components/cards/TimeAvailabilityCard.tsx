"use client";

import { useState } from "react";
import { useChatStore } from "../../store/useChatStore";

export default function TimeAvailabilityCard() {
  const updatePending = useChatStore((s) => s.updatePendingCardField);
  const completeCard = useChatStore((s) => s.completeCardAndSubmit);

  const [hours, setHours] = useState("");
  const [days, setDays] = useState("");
  const [duration, setDuration] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const durationOptions = ["2–4 weeks", "1–3 months", "3–6 months", "self-paced"];

  function allFilled() {
    return hours.trim() !== "" && days.trim() !== "" && duration !== null;
  }

  async function trySubmit() {
    if (!allFilled() || isSubmitting) return;

    const hoursNum = Number(hours);
    const daysNum = Number(days);

    if (hoursNum <= 0 || daysNum <= 0) return;

    setIsSubmitting(true);

    updatePending("hoursPerDay", hoursNum);
    updatePending("daysPerWeek", daysNum);
    updatePending("durationPreference", duration!);

    await Promise.resolve();
    await completeCard();
  }

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-5">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
          PREFERENCE // SCHEDULE
        </span>
        <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
          How much time can you commit?
        </h3>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9E9A90] mb-1">
            Hours per day
          </label>
          <input
            type="number"
            min={1}
            max={16}
            placeholder="e.g. 2"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="w-full bg-[#111110] border border-[#2A2925] rounded-xl px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547]"
          />
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9E9A90] mb-1">
            Days per week
          </label>
          <input
            type="number"
            min={1}
            max={7}
            placeholder="e.g. 5"
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-full bg-[#111110] border border-[#2A2925] rounded-xl px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547]"
          />
        </div>
      </div>

      <div>
        <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-2">
          Preferred overall duration
        </h4>

        <div className="grid sm:grid-cols-2 gap-2.5">
          {durationOptions.map((opt) => {
            const active = duration === opt;
            return (
              <button
                key={opt}
                disabled={isSubmitting}
                onClick={() => setDuration(opt)}
                className={`rounded-xl px-4 py-2.5 text-left text-xs font-medium transition border ${
                  active
                    ? "bg-[#E8C547] border-black text-[#111110] font-bold shadow-[2px_2px_0px_#2A2925]"
                    : "bg-[#111110] border-[#2A2925] text-[#D6D1C7] hover:border-[#4A473F]"
                }`}
              >
                {opt}
              </button>
            );
          })}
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
