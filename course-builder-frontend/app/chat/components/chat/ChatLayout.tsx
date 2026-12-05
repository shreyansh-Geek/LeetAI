"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, LogOut, RotateCcw, Terminal } from "lucide-react";

import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import { useChatStore } from "../../store/useChatStore";
import { useProfileStore } from "../../store/useProfileStore";
import { useAuthStore } from "@/store/useAuthStore";
import FinalConfirmationCard from "../cards/FinalConfirmationCard";

export default function ChatLayout() {
  const router = useRouter();
  const showFinalModal = useChatStore((s) => s.showFinalModal);
  const resetChat = useChatStore((s) => s.resetChat);
  const profile = useProfileStore((s) => s.profile);
  const resetProfile = useProfileStore((s) => s.reset);
  const logout = useAuthStore((s) => s.logout);

  const completedStages = [
    Boolean(profile.topic),
    Boolean(profile.skillLevel),
    Boolean(profile.goalType),
    Boolean(profile.hoursPerDay && profile.daysPerWeek && profile.durationPreference),
    Boolean(profile.learningStyle && profile.videoLength),
    Boolean(profile.favoriteChannels || profile.avoidChannels),
    Boolean(profile.language && profile.needsSubtitles !== null),
    Boolean(profile.motivation && profile.structurePreference),
  ].filter(Boolean).length;

  function handleReset() {
    resetChat();
    resetProfile();
  }

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0E0E0D] bg-grid-subtle text-[#F3EFE6]">
      {/* HEADER */}
      <header className="sticky top-0 z-20 border-b border-[#2A2925] bg-[#0E0E0D]/90 backdrop-blur-md px-4 sm:px-8 py-3.5">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/my-courses"
              className="w-8 h-8 rounded-lg bg-[#E8C547] border border-black flex items-center justify-center shadow-[2px_2px_0px_#2A2925] shrink-0"
              title="LeetAI"
            >
              <Terminal className="w-4 h-4 text-[#111110] stroke-[2.5]" />
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F3EFE6] truncate">
                  LeetAI · Course Architect
                </h1>
                <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#24CFA6]/30 bg-[#14221E] px-2.5 py-0.5 font-mono text-[10px] text-[#24CFA6]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#24CFA6]" />
                  PROFILE {completedStages}/8
                </span>
              </div>
              <p className="text-[11px] text-[#9E9A90] truncate hidden sm:block">
                Conversational onboarding → Structured profile →{" "}
                <span className="text-[#E8C547]">Personalized roadmap</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/my-courses"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#161614] px-3 py-1.5 text-xs font-medium text-[#F3EFE6] hover:border-[#E8C547]/60 hover:text-[#E8C547] transition"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#24CFA6]" />
              <span className="hidden sm:inline">My Courses</span>
            </Link>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#161614] px-3 py-1.5 text-xs font-medium text-[#A19D94] hover:border-[#4A473F] hover:text-[#F3EFE6] transition"
              title="Start a fresh chat"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#161614] px-3 py-1.5 text-xs font-medium text-[#A19D94] hover:border-red-500/40 hover:text-red-300 transition"
              title="Log out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CHAT AREA */}
      <main className="flex flex-1 justify-center overflow-hidden">
        <div className="flex w-full max-w-3xl flex-col px-4 md:px-6">
          <section
            id="chat-scroll"
            className="flex-1 overflow-y-auto py-8 space-y-6"
          >
            <MessageList />
          </section>

          <section className="pb-6 pt-2">
            <ChatInput />
          </section>
        </div>
      </main>

      {showFinalModal && <FinalConfirmationCard />}
    </div>
  );
}
