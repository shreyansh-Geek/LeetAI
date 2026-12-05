"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorStateProps {
  message: string;
}

export function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#0E0E0D] bg-grid-subtle text-[#F3EFE6] px-6">
      <div className="max-w-md w-full tactile-card rounded-2xl p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6 text-red-400" />
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-red-400">
            PIPELINE ERROR
          </p>
          <h2 className="font-display text-xl font-bold text-[#F3EFE6] mt-1">
            Something went wrong
          </h2>
          <p className="text-[#9E9A90] text-xs mt-2 leading-relaxed">
            {message}
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <Link
            href="/my-courses"
            className="flex-1 py-2.5 rounded-xl border border-[#2A2925] bg-[#111110] text-xs font-medium text-[#D6D1C7] hover:border-[#4A473F] transition"
          >
            My Courses
          </Link>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#E8C547] text-[#111110] text-xs font-bold border border-black shadow-[2px_2px_0px_#2A2925] hover:bg-[#f0cf5a] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      </div>
    </div>
  );
}
