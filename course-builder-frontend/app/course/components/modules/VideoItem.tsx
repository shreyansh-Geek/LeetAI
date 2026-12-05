"use client";

import { ModuleVideo } from "../../types/module";
import { ExternalLink, Play } from "lucide-react";

function ensureYouTubeUrl(url: string) {
  if (!url) return "#";
  if (url.startsWith("http")) return url;
  return `https://www.youtube.com/watch?v=${url}`;
}

interface Props {
  video: ModuleVideo;
  index: number;
}

export function VideoItem({ video, index }: Props) {
  return (
    <a
      href={ensureYouTubeUrl(video.url)}
      target="_blank"
      rel="noopener noreferrer"
      className="group block bg-[#111110] border border-[#2A2925] rounded-xl p-4 hover:border-[#E8C547]/70 hover:bg-[#191916] transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#1D1D1A] border border-[#2A2925] flex items-center justify-center shrink-0 group-hover:bg-[#E8C547] group-hover:border-black transition">
            <Play className="w-3.5 h-3.5 text-[#E8C547] group-hover:text-[#111110] fill-current" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#F3EFE6] group-hover:text-[#E8C547] transition leading-snug">
              <span className="font-mono text-xs text-[#7C786F] mr-1.5">
                {String(index).padStart(2, "0")}.
              </span>
              {video.title}
            </p>
            <p className="text-xs text-[#9E9A90] mt-1.5 leading-relaxed">
              {video.whyChosen ||
                video.reason ||
                "Recommended based on your preferences."}
            </p>
          </div>
        </div>

        <ExternalLink className="w-4 h-4 text-[#7C786F] group-hover:text-[#E8C547] shrink-0 mt-1 transition" />
      </div>
    </a>
  );
}
