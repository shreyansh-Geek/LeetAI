"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  BookOpen,
  CheckCircle2,
  Layers,
  Play,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { InteractiveWorkspacePreview } from "./InteractiveWorkspacePreview";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
};

export function LandingView() {
  return (
    <div className="min-h-screen bg-[#0E0E0D] bg-grid-subtle text-[#F3EFE6] flex flex-col">
      {/* Top Studio Bar */}
      <nav className="sticky top-0 z-50 border-b border-[#2A2925] bg-[#0E0E0D]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-[#E8C547] border border-black flex items-center justify-center shadow-[2px_2px_0px_#2A2925] group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:shadow-none transition-all">
                <Terminal className="w-4 h-4 text-[#111110] stroke-[2.5]" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-[#F3EFE6]">
                LEET<span className="text-[#24CFA6]">AI</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-2 pl-4 border-l border-[#2A2925] text-xs font-mono text-[#9E9A90]">
              <span className="kbd-pill">RAG</span>
              <span>Qdrant + Gemini 2.5</span>
              <span className="text-[#3D3B34]">•</span>
              <span className="kbd-pill">YT v3</span>
              <span>Live Discovery</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#24CFA6]/30 bg-[#14221E] px-3 py-1 font-mono text-[11px] text-[#24CFA6]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#24CFA6] animate-pulse" />
              STUDIO READY
            </span>

            <Link
              href="/login"
              className="px-3.5 py-1.5 rounded-lg border border-[#2A2925] bg-[#161614] text-xs font-medium text-[#F3EFE6] hover:border-[#4A473F] hover:bg-[#1E1E1B] transition"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="px-4 py-1.5 rounded-lg bg-[#E8C547] text-[#111110] text-xs font-bold border border-black shadow-[2px_2px_0px_#2A2925] hover:bg-[#f0cf5a] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Hero + Bento Showcase */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-12 pb-20">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Editorial Headline */}
          <motion.div
            variants={fadeUp}
            initial="initial"
            animate="animate"
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#2A2925] bg-[#161614] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#D6D1C7]">
                <span className="w-2 h-2 rounded-full bg-[#24CFA6]" />
                Adaptive Learning Architect
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8C547] text-[#111110] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                Zero Fluff Roadmaps
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl xl:text-[64px] font-bold tracking-[-0.03em] leading-[1.03] text-[#F3EFE6]">
              EVERYTHING YOU NEED TO{" "}
              <motion.span
                initial={{ opacity: 0, scale: 0.95, rotate: 0 }}
                animate={{ opacity: 1, scale: 1, rotate: -1 }}
                transition={{ delay: 0.18, duration: 0.35 }}
                className="inline-block bg-[#E8C547] text-[#111110] px-3 py-0.5 rounded-md border border-black shadow-[4px_4px_0px_#2A2925] mt-1"
              >
                MASTER ANY SKILL.
              </motion.span>
            </h1>

            <p className="text-base sm:text-lg text-[#A19D94] max-w-xl leading-relaxed">
              Stop drowning in scattered YouTube playlists. Tell{" "}
              <strong className="text-[#F3EFE6]">LeetAI</strong> your goals,
              schedule, and pace—get a multi-module roadmap, ranked tutorials,
              auto-generated flashcards &amp; quizzes, and a{" "}
              <span className="text-[#24CFA6] font-medium">
                RAG tutor grounded in your course transcripts.
              </span>
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                href="/signup"
                className="group inline-flex items-center justify-center gap-2.5 bg-[#E8C547] text-[#111110] px-6 py-3.5 rounded-xl font-bold text-sm border border-black shadow-[4px_4px_0px_#2A2925] hover:bg-[#f0cf5a] hover:-translate-y-0.5 transition-all"
              >
                Build My Roadmap
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/my-courses"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#2A2925] bg-[#161614] text-sm font-semibold text-[#F3EFE6] hover:border-[#4A473F] hover:bg-[#1E1E1B] transition"
              >
                <BookOpen className="w-4 h-4 text-[#24CFA6]" />
                Open My Courses
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-[#7C786F]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#24CFA6]" />
                SSE Real-Time Streaming
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#24CFA6]" />
                Transcript-Backed Study Packs
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#24CFA6]" />
                Qdrant Cloud Vector RAG
              </span>
            </div>
          </motion.div>

          {/* Right Column: Tactile Preview Bento */}
          <motion.div
            variants={fadeUp}
            initial="initial"
            animate="animate"
            transition={{ delay: 0.12, duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="rounded-2xl bg-gold-stripes border-2 border-black p-6 text-[#111110] shadow-[6px_6px_0px_#2A2925] hover:-translate-y-0.5 transition-transform">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#111110] text-[#F3EFE6] px-2.5 py-1 font-mono text-[11px] font-semibold">
                  <Zap className="w-3 h-3 text-[#E8C547]" />
                  COURSE ENGINE v2
                </span>
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                  4-STAGE PIPELINE
                </span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight">
                Goal → Curated Curriculum in Seconds
              </h2>
              <p className="text-xs sm:text-sm font-medium text-[#111110]/80 mt-1.5 leading-relaxed">
                Two-pass Gemini architect + YouTube Data API v3 ranking +
                transcript ingestion for instant doubt resolution.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-[#F3EFE6] border border-black/80 px-3 py-2.5">
                  <p className="font-mono text-[10px] uppercase text-[#5C584F]">
                    STUDY PACK
                  </p>
                  <p className="text-xs font-bold mt-0.5">
                    Notes · Quiz · Project
                  </p>
                </div>
                <div className="rounded-xl bg-[#111110] text-[#F3EFE6] px-3 py-2.5">
                  <p className="font-mono text-[10px] uppercase text-[#24CFA6]">
                    AI TUTOR
                  </p>
                  <p className="text-xs font-bold mt-0.5">
                    Cited RAG Answers
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="tactile-card rounded-xl p-4 hover:border-[#E8C547]/60 hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-[#E8C547] uppercase tracking-wider">
                    MODULE 01
                  </span>
                  <Play className="w-3.5 h-3.5 text-[#24CFA6]" />
                </div>
                <p className="text-sm font-semibold text-[#F3EFE6]">
                  Ranked Video Curation
                </p>
                <p className="text-xs text-[#9E9A90] mt-1">
                  Scores relevance, duration fit, diversity &amp; channel prefs.
                </p>
              </div>

              <div className="tactile-card rounded-xl p-4 hover:border-[#24CFA6]/60 hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] text-[#24CFA6] uppercase tracking-wider">
                    MODULE 02
                  </span>
                  <Bot className="w-3.5 h-3.5 text-[#E8C547]" />
                </div>
                <p className="text-sm font-semibold text-[#F3EFE6]">
                  Scoped RAG Tutor
                </p>
                <p className="text-xs text-[#9E9A90] mt-1">
                  Switch between current module or full-course vector memory.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Interactive Studio Workspace Preview */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mt-16 sm:mt-20"
        >
          <InteractiveWorkspacePreview />
        </motion.section>

        {/* 4-Step Architecture Bento Grid */}
        <section className="mt-20">
          <div className="flex items-center justify-between border-b border-[#2A2925] pb-4 mb-6">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#E8C547]">
                SYSTEM WORKFLOW
              </span>
              <h2 className="font-display text-2xl font-bold text-[#F3EFE6] mt-0.5">
                How LeetAI Architects Your Learning
              </h2>
            </div>
            <span className="hidden sm:inline font-mono text-xs text-[#7C786F]">
              01 — 04 PIPELINE
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                step: "01",
                icon: <Bot className="w-5 h-5 text-[#E8C547]" />,
                title: "Conversational Profiling",
                desc: "Interactive onboarding cards extract your skill level, weekly hours, language, and preferred channels.",
              },
              {
                step: "02",
                icon: <Layers className="w-5 h-5 text-[#24CFA6]" />,
                title: "Discovery & Ranking",
                desc: "Targeted YouTube Data API v3 queries ranked by topic coverage, duration fit, freshness & diversity.",
              },
              {
                step: "03",
                icon: <BookOpen className="w-5 h-5 text-[#E8C547]" />,
                title: "On-Demand Study Pack",
                desc: "Generate Markdown notes, flip flashcards, scored MCQ quizzes, and mini-projects cached per module.",
              },
              {
                step: "04",
                icon: <Sparkles className="w-5 h-5 text-[#24CFA6]" />,
                title: "Qdrant RAG Tutoring",
                desc: "Ask doubts grounded strictly in video transcripts & study notes with clickable source citations.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08, duration: 0.35 }}
                className="tactile-card rounded-2xl p-5 hover:border-[#3D3B34] hover:-translate-y-0.5 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#1D1D1A] border border-[#2A2925] flex items-center justify-center">
                      {item.icon}
                    </div>
                    <span className="font-mono text-xs text-[#6F6C64]">
                      /{item.step}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#F3EFE6] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#9E9A90] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      {/* Studio Footer */}
      <footer className="border-t border-[#2A2925] bg-[#121210] py-6 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5 text-[#9E9A90]">
            <span className="font-display font-bold text-[#F3EFE6]">
              LEET<span className="text-[#24CFA6]">AI</span>
            </span>
            <span className="text-[#3D3B34]">•</span>
            <span>GenAI Course Architect &amp; RAG Tutor</span>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px] text-[#7C786F]">
            <Link href="/login" className="hover:text-[#F3EFE6] transition">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-[#E8C547] transition">
              Sign up
            </Link>
            <Link href="/chat" className="hover:text-[#24CFA6] transition">
              Launch Studio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}