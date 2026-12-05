"use client";

import { useChatStore } from "../../store/useChatStore";
import { useCourseBuildStore } from "@/app/course/store/useCourseBuildStore";
import { useProfileStore } from "../../store/useProfileStore";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export default function FinalConfirmationCard() {
  const setShowFinalModal = useChatStore((s) => s.setShowFinalModal);
  const startBuild = useCourseBuildStore((s) => s.startBuild);
  const profile = useProfileStore((s) => s.profile);
  const router = useRouter();

  async function handleStart() {
    setShowFinalModal(false);
    const summary = "";
    await startBuild(router, profile, summary);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={() => setShowFinalModal(false)}
      />

      <div className="relative w-full max-w-md space-y-5 p-6 rounded-2xl bg-[#161614] border border-[#2A2925] shadow-[0_24px_60px_rgba(0,0,0,0.85)] animate-cardRise">
        <div className="w-11 h-11 rounded-xl bg-[#E8C547] border border-black flex items-center justify-center mx-auto shadow-[3px_3px_0px_#2A2925]">
          <Sparkles className="w-5 h-5 text-[#111110]" />
        </div>

        <div className="text-center space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#24CFA6]">
            CONFIRMATION // LAUNCH PIPELINE
          </p>
          <h2 className="font-display text-xl font-bold text-[#F3EFE6]">
            Ready to Build Your Course?
          </h2>
          <p className="text-xs text-[#9E9A90] leading-relaxed">
            LeetAI will plan your modules, rank real YouTube tutorials, and
            index transcripts into Qdrant for your AI Tutor.
          </p>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            onClick={() => setShowFinalModal(false)}
            className="flex-1 py-2.5 text-xs font-medium rounded-xl bg-[#111110] border border-[#2A2925] text-[#D6D1C7] hover:border-[#4A473F] transition"
          >
            Go Back
          </button>

          <button
            onClick={handleStart}
            className="flex-1 py-2.5 text-xs font-bold rounded-xl bg-[#E8C547] text-[#111110] border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] transition"
          >
            Start Building
          </button>
        </div>
      </div>
    </div>
  );
}
