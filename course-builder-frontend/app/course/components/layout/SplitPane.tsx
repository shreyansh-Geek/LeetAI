"use client";

import React from "react";
import { useCourseStore } from "../../store/useCourseStore";

interface SplitPaneProps {
  left: React.ReactNode;
  right: React.ReactNode;
}

export function SplitPane({ left, right }: SplitPaneProps) {
  const { sidebarOpen } = useCourseStore();

  return (
    <div className="w-full h-screen flex flex-col md:flex-row overflow-hidden bg-[#0E0E0D] text-[#F3EFE6]">
      {/* LEFT PANE */}
      {left && (
        <div
          className={`transition-all duration-300 shrink-0 overflow-hidden ${
            sidebarOpen
              ? "max-h-60 md:max-h-none md:w-[300px] lg:w-[330px] border-b md:border-b-0 md:border-r border-[#2A2925]"
              : "h-0 md:h-auto md:w-0 border-none"
          } bg-[#121210] flex flex-col`}
        >
          {sidebarOpen && left}
        </div>
      )}

      {/* RIGHT PANE */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
        {right}
      </div>
    </div>
  );
}
