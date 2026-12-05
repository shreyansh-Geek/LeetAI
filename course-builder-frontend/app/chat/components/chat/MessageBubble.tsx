"use client";

import { Bot, User } from "lucide-react";
import { ChatMessage } from "../../types/chat";

export default function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end items-end gap-2.5">
        <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-br-sm text-sm leading-relaxed bg-[#1D1D1A] border border-[#E8C547]/45 text-[#F3EFE6] shadow-md">
          {message.text}
        </div>
        <div className="w-7 h-7 rounded-lg bg-[#E8C547] border border-black flex items-center justify-center shrink-0">
          <User className="w-3.5 h-3.5 text-[#111110]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start items-end gap-2.5">
      <div className="w-7 h-7 rounded-lg bg-[#161614] border border-[#24CFA6]/40 flex items-center justify-center shrink-0">
        <Bot className="w-3.5 h-3.5 text-[#24CFA6]" />
      </div>
      <div className="max-w-[82%] px-4 py-3 rounded-2xl rounded-bl-sm text-sm leading-relaxed bg-[#161614] border border-[#2A2925] text-[#F3EFE6] shadow-md">
        {message.text}
      </div>
    </div>
  );
}
