"use client";

import { Loader2 } from "lucide-react";
import ChatLayout from "./components/chat/ChatLayout";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function ChatPage() {
  const { hydrated, isAuthenticated } = useRequireAuth();

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0E0E0D] bg-grid-subtle flex flex-col items-center justify-center gap-3 text-[#F3EFE6]">
        <Loader2 className="w-7 h-7 text-[#E8C547] animate-spin" />
        <span className="font-mono text-xs text-[#9E9A90]">
          LOADING ARCHITECT…
        </span>
      </div>
    );
  }

  return <ChatLayout />;
}
