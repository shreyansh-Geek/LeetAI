"use client";

import { PlaylistItem } from "../../types/course";
import { ExternalLink } from "lucide-react";
import { formatDuration } from "../../utils/time";

function ensureYouTubeUrl(url: string) {
  if (!url) return "#";
  if (url.startsWith("http")) return url;
  return `https://www.youtube.com/watch?v=${url}`;
}

interface Props {
  video: PlaylistItem;
  index: number;
}

export function PlaylistVideoItem({ video, index }: Props) {
  const duration = video.duration;

  return (
    <a
      href={ensureYouTubeUrl(video.url)}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#111110] border border-[#2A2925] hover:bg-[#191916] hover:border-[#E8C547]/60 transition"
    >
      <div className="flex items-start gap-3 min-w-0">
        <span className="font-mono text-xs text-[#7C786F] mt-0.5 shrink-0">
          {String(index).padStart(2, "0")}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#F3EFE6] group-hover:text-[#E8C547] transition truncate">
            {video.title}
          </p>
          <p className="font-mono text-[11px] text-[#8E8A80] mt-0.5">
            {video.channel} • {formatDuration(duration)}
          </p>
        </div>
      </div>

      <ExternalLink className="text-[#7C786F] group-hover:text-[#E8C547] w-4 h-4 shrink-0 transition" />
    </a>
  );
}
