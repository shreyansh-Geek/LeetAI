// app/chat/components/chat/ChatLayout.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, LogOut, RotateCcw } from "lucide-react";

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
  const resetProfile = useProfileStore((s) => s.reset);
  const logout = useAuthStore((s) => s.logout);

  function handleReset() {
    resetChat();
    resetProfile();
  }

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <div
      className="relative flex min-h-screen flex-col text-slate-100"
      style={{
        background:
          "radial-gradient(circle at top, #020b09 0%, #000000 45%, #000000 100%)",
      }}
    >
      {/* TOP CENTER MINT GLOW */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[-140px] h-[320px] opacity-[0.45]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(36,207,166,0.38), transparent 65%)",
          filter: "blur(26px)",
        }}
      />

      {/* LEFT MID-SIDE ASSISTANT MINT GLOW */}
      <div
        className="pointer-events-none absolute left-[-120px] top-[260px] w-[420px] h-[420px] opacity-[0.22]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(36,207,166,0.28), transparent 75%)",
          filter: "blur(50px)",
        }}
      />

      {/* BOTTOM DARKENING VIGNETTE */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[180px] opacity-[0.4]"
        style={{
          background:
            "radial-gradient(circle at 50% 100%, rgba(0,0,0,0.85), transparent 70%)",
        }}
      />

      {/* HEADER */}
      <header
        className="z-10 border-b border-white/10 px-6 py-4 md:px-10"
        style={{
          backdropFilter: "blur(18px)",
          background: "rgba(0,0,0,0.45)",
        }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="text-left">
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight">
              LeetAI · Course Architect
            </h1>
            <p className="mt-0.5 text-xs text-slate-300">
              Conversational onboarding → Structured profile →{" "}
              <span className="text-[#24CFA6]">Personalized roadmap</span>
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/my-courses"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#24CFA6]/40 hover:text-[#24CFA6] transition"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">My Courses</span>
            </Link>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/25 hover:text-white transition"
              title="Start a fresh chat"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-red-500/40 hover:text-red-400 transition"
              title="Log out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CHAT AREA */}
      <main className="flex flex-1 justify-center">
        <div className="flex w-full max-w-4xl flex-col px-4 md:px-6 lg:px-0">
          <section
            id="chat-scroll"
            className="flex-1 overflow-y-auto py-8 md:py-10 space-y-8"
          >
            <MessageList />
          </section>

          <section className="pb-6 md:pb-10">
            <ChatInput />
          </section>
        </div>
      </main>
      {showFinalModal && <FinalConfirmationCard />}
    </div>
  );
}