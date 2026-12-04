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

  if (!tutorOpen || !course) return null;

  const activeModule = course.modules?.[activeModuleIndex];

  async function handleSend() {
    const q = input.trim();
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
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#090909] border-l border-[#1f1f1f] shadow-2xl flex flex-col">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[#1f1f1f] flex items-center justify-between bg-[#0d0d0d]">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#24CFA6]/15 text-[#24CFA6]">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">AI Course Tutor (RAG)</h3>
            <p className="text-[11px] text-gray-400">
              Grounded in transcripts & study notes
            </p>
          </div>
        </div>

        <button
          onClick={() => setTutorOpen(false)}
          className="text-gray-400 hover:text-white p-1"
          aria-label="Close tutor"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scope toggle */}
      <div className="px-4 py-2 border-b border-[#1a1a1a] bg-[#0b0b0b] flex items-center justify-between text-xs">
        <span className="text-gray-400 truncate max-w-[200px]">
          {scopeCurrentModule
            ? `Module ${activeModuleIndex + 1}: ${activeModule?.title || ""}`
            : "Entire Course"}
        </span>
        <div className="flex rounded-lg bg-[#141414] p-0.5 border border-[#222]">
          <button
            onClick={() => setScopeCurrentModule(true)}
            className={`px-2 py-1 rounded-md transition ${
              scopeCurrentModule
                ? "bg-[#24CFA6] text-black font-medium"
                : "text-gray-400"
            }`}
          >
            Module
          </button>
          <button
            onClick={() => setScopeCurrentModule(false)}
            className={`px-2 py-1 rounded-md transition ${
              !scopeCurrentModule
                ? "bg-[#24CFA6] text-black font-medium"
                : "text-gray-400"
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
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                m.role === "user"
                  ? "bg-[#07261f] border border-[#24CFA6]/50 text-white whitespace-pre-wrap"
                  : "bg-[#141414] border border-[#222] text-gray-200"
              }`}
            >
              {m.role === "assistant" ? (
                <MarkdownBlock content={m.text} />
              ) : (
                m.text
              )}
            </div>

            {m.sources && m.sources.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
                {m.sources.map((src, sIdx) =>
                  src.url ? (
                    <a
                      key={sIdx}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#121c19] border border-[#24CFA6]/30 text-[#24CFA6] hover:bg-[#182722]"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span className="truncate max-w-[160px]">{src.title}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ) : (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#151515] border border-[#262626] text-gray-400"
                    >
                      {src.title}
                    </span>
                  )
                )}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Loader2 className="w-4 h-4 animate-spin text-[#24CFA6]" />
            Searching Qdrant transcripts & notes...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[#1f1f1f] bg-[#0c0c0c] flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask a doubt from this module..."
          className="flex-1 bg-[#141414] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white placeholder:text-gray-500 outline-none focus:border-[#24CFA6]"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="p-2 rounded-xl bg-[#24CFA6] text-black hover:bg-[#1fb893] transition disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}