"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Loader2, ExternalLink, Sparkles } from "lucide-react";
import { useCourseStore } from "../../store/useCourseStore";
import { useCourseBuildStore } from "../../store/useCourseBuildStore";
import { askCourseTutor, TutorSource } from "../../utils/api";
import { MarkdownBlock } from "../common/MarkdownBlock";

interface TutorMsg {
  role: "user" | "assistant";
  text: string;
  sources?: TutorSource[];
}

const TUTOR_STARTERS = [
  "Summarize the core concepts of this module.",
  "Give me a practical example from the videos.",
  "What common mistakes should I avoid here?",
];

export function TutorDrawer() {
  const { tutorOpen, setTutorOpen, activeModuleIndex } = useCourseStore();
  const { course } = useCourseBuildStore();

  const [scopeCurrentModule, setScopeCurrentModule] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<TutorMsg[]>([
    {
      role: "assistant",
      text: "Hi! I am your RAG-powered Course Tutor. Ask me anything about the videos, transcripts, or study notes in this course.",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!tutorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTutorOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tutorOpen, setTutorOpen]);

  if (!tutorOpen || !course) return null;

  const activeModule = course.modules?.[activeModuleIndex];

  async function submitQuestion(rawQuestion: string) {
    const q = rawQuestion.trim();
    if (!q || loading || !course?.id) return;

    const historyToSend = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    try {
      const res = await askCourseTutor({
        course_id: course.id,
        question: q,
        module_index: scopeCurrentModule ? activeModuleIndex : null,
        history: historyToSend,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.answer,
          sources: res.sources,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            err instanceof Error
              ? `Error: ${err.message}`
              : "Could not reach the AI Tutor.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]"
        onClick={() => setTutorOpen(false)}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#121210] border-l border-[#2A2925] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#2A2925] flex items-center justify-between bg-[#161614]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#24CFA6] border border-black flex items-center justify-center">
              <Bot className="w-4 h-4 text-[#111110]" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-[#F3EFE6]">
                AI Course Tutor
              </h3>
              <p className="font-mono text-[10px] text-[#24CFA6] uppercase tracking-wider">
                Qdrant RAG · Transcript Grounded
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex kbd-pill">Esc</span>
            <button
              onClick={() => setTutorOpen(false)}
              className="w-8 h-8 rounded-lg border border-[#2A2925] bg-[#111110] flex items-center justify-center text-[#9E9A90] hover:text-[#F3EFE6]"
              aria-label="Close tutor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scope toggle */}
        <div className="px-4 py-2.5 border-b border-[#2A2925] bg-[#0E0E0D] flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] text-[#9E9A90] truncate max-w-[200px]">
            {scopeCurrentModule
              ? `M${activeModuleIndex + 1}: ${activeModule?.title || ""}`
              : "Scope: Entire Course"}
          </span>
          <div className="flex rounded-lg bg-[#161614] p-0.5 border border-[#2A2925] shrink-0">
            <button
              onClick={() => setScopeCurrentModule(true)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                scopeCurrentModule
                  ? "bg-[#E8C547] text-[#111110]"
                  : "text-[#9E9A90] hover:text-[#F3EFE6]"
              }`}
            >
              Module
            </button>
            <button
              onClick={() => setScopeCurrentModule(false)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
                !scopeCurrentModule
                  ? "bg-[#E8C547] text-[#111110]"
                  : "text-[#9E9A90] hover:text-[#F3EFE6]"
              }`}
            >
              Full Course
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scroll-sm">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                m.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "bg-[#1D1D1A] border border-[#E8C547]/45 text-[#F3EFE6] whitespace-pre-wrap"
                    : "bg-[#161614] border border-[#2A2925] text-[#D6D1C7]"
                }`}
              >
                {m.role === "assistant" ? (
                  <MarkdownBlock content={m.text} />
                ) : (
                  m.text
                )}
              </div>

              {m.sources && m.sources.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                  {m.sources.map((src, sIdx) =>
                    src.url ? (
                      <a
                        key={sIdx}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full bg-[#14221E] border border-[#24CFA6]/30 text-[#24CFA6] hover:border-[#24CFA6]"
                      >
                        <Sparkles className="w-2.5 h-2.5" />
                        <span className="truncate max-w-[160px]">
                          {src.title}
                        </span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ) : (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full bg-[#161614] border border-[#2A2925] text-[#9E9A90]"
                      >
                        {src.title}
                      </span>
                    )
                  )}
                </div>
              )}
            </div>
          ))}

          {messages.length === 1 && !loading && (
            <div className="space-y-1.5 pt-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#7C786F]">
                SUGGESTED PROMPTS
              </p>
              {TUTOR_STARTERS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => submitQuestion(q)}
                  className="block w-full text-left rounded-xl border border-[#2A2925] bg-[#161614] px-3 py-2 text-xs text-[#D6D1C7] hover:border-[#24CFA6]/60 hover:text-[#24CFA6] transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-mono text-[#9E9A90]">
              <Loader2 className="w-4 h-4 animate-spin text-[#24CFA6]" />
              Searching Qdrant transcripts &amp; notes...
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-[#2A2925] bg-[#161614] flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submitQuestion(input)}
            placeholder="Ask a doubt from this module..."
            className="flex-1 bg-[#111110] border border-[#2A2925] rounded-xl px-3.5 py-2 text-xs text-[#F3EFE6] placeholder:text-[#6F6C64] outline-none focus:border-[#24CFA6]"
          />
          <button
            onClick={() => submitQuestion(input)}
            disabled={loading || !input.trim()}
            className="p-2.5 rounded-xl bg-[#24CFA6] text-[#111110] border border-black hover:bg-[#2be0b5] transition disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </>
  );
}
