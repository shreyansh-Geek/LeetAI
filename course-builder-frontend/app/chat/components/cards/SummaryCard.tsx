"use client";

import { useProfileStore } from "../../store/useProfileStore";
import { useChatStore } from "../../store/useChatStore";

export default function SummaryCard() {
  const profile = useProfileStore((s) => s.profile);
  const setShowFinalModal = useChatStore((s) => s.setShowFinalModal);

  const fields = [
    ["Subject", profile.topic || "—"],
    ["Skill Level", profile.skillLevel],
    ["Goal", profile.goalType],
    ["Detail", profile.goalDetail || "—"],
    ["Hours / Day", profile.hoursPerDay],
    ["Days / Week", profile.daysPerWeek],
    ["Duration", profile.durationPreference],
    ["Learning Style", profile.learningStyle],
    ["Video Length", profile.videoLength],
    ["Quizzes", profile.wantsQuizzes ? "Yes" : "No"],
    ["Projects", profile.wantsProjects ? "Yes" : "No"],
    ["Fav Channels", profile.favoriteChannels || "—"],
    ["Avoid", profile.avoidChannels || "—"],
    ["Language", profile.language],
    ["Subtitles", profile.needsSubtitles ? "Yes" : "No"],
    ["Hardware", profile.hardwareConstraints || "—"],
    ["Motivation", profile.motivation],
    ["Structure", profile.structurePreference],
  ];

  return (
    <div className="tactile-card rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#24CFA6]">
            READY // PROFILE COMPLETE
          </span>
          <h3 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
            Review Your Preferences
          </h3>
        </div>
        <span className="rounded-md bg-[#14221E] border border-[#24CFA6]/30 px-2 py-0.5 font-mono text-[10px] text-[#24CFA6]">
          8/8 VERIFIED
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-xs rounded-xl bg-[#111110] border border-[#2A2925] p-4">
        {fields.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-2 border-b border-[#22211D] pb-1.5"
          >
            <span className="font-mono text-[11px] text-[#8E8A80]">{label}</span>
            <span className="text-[#F3EFE6] font-medium truncate max-w-[160px] text-right">
              {String(value ?? "—")}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowFinalModal(true)}
        className="w-full py-3 rounded-xl bg-[#E8C547] text-[#111110] text-xs font-bold border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] transition"
      >
        Looks Good — Continue
      </button>
    </div>
  );
}
