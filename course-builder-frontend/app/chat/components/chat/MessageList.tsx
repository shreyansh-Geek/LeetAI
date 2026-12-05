"use client";

import { useEffect, useRef } from "react";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { useChatStore } from "../../store/useChatStore";
import MessageBubble from "./MessageBubble";
import CardRenderer from "./CardRenderer";

const STARTER_PROMPTS = [
  {
    tag: "INTERVIEW PREP",
    text: "I want to learn DSA in Java from scratch to crack software engineering interviews in 4 months.",
  },
  {
    tag: "FULL-STACK",
    text: "Build a personalized roadmap for Next.js, TypeScript, and FastAPI with hands-on projects.",
  },
  {
    tag: "AI & ML",
    text: "Teach me Machine Learning and Deep Learning for Computer Vision, 2 hours a day.",
  },
];

export default function MessageList() {
  const messages = useChatStore((s) => s.messages);
  const status = useChatStore((s) => s.status);
  const sendUserMessage = useChatStore((s) => s.sendUserMessage);

  const lastAssistantWithCards = [...messages]
    .reverse()
    .find((m) => m.role === "assistant" && m.uiCards?.length);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!endRef.current) return;
    endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  return (
    <>
      {/* Empty Welcome Hero */}
      {messages.length === 0 && status === "idle" && (
        <div className="animate-cardRise space-y-6 pt-4">
          <div className="rounded-2xl bg-gold-stripes border-2 border-black p-6 text-[#111110] shadow-[5px_5px_0px_#2A2925]">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#111110] text-[#F3EFE6] px-2.5 py-1 font-mono text-[11px] font-semibold">
                <Sparkles className="w-3 h-3 text-[#E8C547]" />
                COURSE ARCHITECT STUDIO
              </span>
              <span className="font-mono text-[11px] font-bold uppercase">
                STEP 01 // TOPIC
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              What do you want to master next?
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#111110]/85 mt-1.5 leading-relaxed max-w-xl">
              Describe your target skill, current level, or timeline in plain
              English. LeetAI extracts everything it can and asks only what&apos;s
              missing.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#7C786F] mb-3">
              QUICK STARTERS
            </p>
            <div className="grid sm:grid-cols-3 gap-3">
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => sendUserMessage(item.text)}
                  className="group tactile-card rounded-xl p-4 text-left hover:border-[#E8C547]/70 hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10px] text-[#E8C547] uppercase tracking-wider">
                        {item.tag}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#7C786F] group-hover:text-[#E8C547] transition" />
                    </div>
                    <p className="text-xs text-[#D6D1C7] leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      {messages.map((msg) => (
        <div key={msg.id} className="space-y-3 animate-softFade">
          <MessageBubble message={msg} />
        </div>
      ))}

      {/* Active Cards */}
      {lastAssistantWithCards?.uiCards?.map((card) => (
        <div key={card} className="animate-cardRise">
          <CardRenderer type={card} />
        </div>
      ))}

      {/* Thinking loader */}
      {status === "loading" && (
        <div className="mt-2 inline-flex items-center gap-2.5 rounded-xl border border-[#2A2925] bg-[#161614] px-3.5 py-2 animate-softFade">
          <div className="flex gap-1">
            <span className="loader-dot" />
            <span className="loader-dot loader-delay-1" />
            <span className="loader-dot loader-delay-2" />
          </div>
          <span className="font-mono text-[11px] tracking-wide text-[#9E9A90]">
            LeetAI is thinking…
          </span>
        </div>
      )}

      <div ref={endRef} />
    </>
  );
}
