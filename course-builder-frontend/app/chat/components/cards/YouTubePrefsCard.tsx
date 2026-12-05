"use client";

import { useState } from "react";
import { useChatStore } from "../../store/useChatStore";

export default function YouTubePrefsCard() {
  const updatePending = useChatStore((s) => s.updatePendingCardField);
  const completeCard = useChatStore((s) => s.completeCardAndSubmit);

  const [fav, setFav] = useState("");
  const [avoid, setAvoid] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function saveAll() {
    if (isSubmitting) return;
    setIsSubmitting(true);

    updatePending("favoriteChannels", fav.trim() || "None");
    updatePending("avoidChannels", avoid.trim() || "None");

    await Promise.resolve();
    await completeCard();
  }

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-5">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
          PREFERENCE // CHANNELS
        </span>
        <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
          YouTube Preferences
        </h3>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-1.5">
          Favorite channels (optional)
        </label>
        <input
          value={fav}
          onChange={(e) => setFav(e.target.value)}
          placeholder="e.g., Hitesh Choudhary, Fireship"
          className="w-full bg-[#111110] border border-[#2A2925] rounded-xl px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547]"
        />
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#9E9A90] mb-1.5">
          Channels to avoid (optional)
        </label>
        <input
          value={avoid}
          onChange={(e) => setAvoid(e.target.value)}
          placeholder="e.g., long unstructured tutorials"
          className="w-full bg-[#111110] border border-[#2A2925] rounded-xl px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547]"
        />
      </div>

      <button
        onClick={saveAll}
        disabled={isSubmitting}
        className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#E8C547] text-[#111110] border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] transition disabled:opacity-40"
      >
        {isSubmitting ? "Saving..." : "Save YouTube Preferences"}
      </button>
    </div>
  );
}
