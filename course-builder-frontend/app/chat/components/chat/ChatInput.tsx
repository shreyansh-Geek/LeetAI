"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useChatStore } from "../../store/useChatStore";

export default function ChatInput() {
  const [text, setText] = useState("");

  const sendMessage = useChatStore((s) => s.sendUserMessage);
  const status = useChatStore((s) => s.status);
  const activeCard = useChatStore((s) => s.activeCard);

  const locked = status === "loading" || Boolean(activeCard);

  async function handleSend() {
    if (!text.trim() || locked) return;
    await sendMessage(text);
    setText("");
  }

  return (
    <div className="flex justify-center w-full">
      <div className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 border border-[#2A2925] bg-[#161614] shadow-[0_12px_32px_rgba(0,0,0,0.6)] focus-within:border-[#E8C547]/70 transition-all">
        <input
          disabled={locked}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={
            locked
              ? "Complete the card above to continue…"
              : "Describe your learning goal, timeline, or level…"
          }
          className="flex-1 bg-transparent text-sm text-[#F3EFE6] placeholder:text-[#6F6C64] outline-none disabled:opacity-50"
        />

        <span className="hidden sm:inline-flex kbd-pill">Enter ↵</span>

        <button
          disabled={locked || !text.trim()}
          onClick={handleSend}
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[#E8C547] text-[#111110] border border-black shadow-[2px_2px_0px_#2A2925] hover:bg-[#f0cf5a] transition disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed"
        >
          Send
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
