"use client";

import { PlaylistItem } from "../../types/course";
import { PlaylistVideoItem } from "./PlaylistVideoItem";
import { ListVideo } from "lucide-react";

interface Props {
  playlist: PlaylistItem[];
}

export function PlaylistCard({ playlist }: Props) {
  const hasItems = playlist && playlist.length > 0;

  return (
    <section className="tactile-card rounded-2xl p-6">
      <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-[#2A2925]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1D1D1A] border border-[#2A2925] flex items-center justify-center">
            <ListVideo className="text-[#E8C547] w-4 h-4" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#9E9A90]">
              FULL COURSE INDEX
            </span>
            <h2 className="font-display text-lg font-bold text-[#F3EFE6]">
              Complete Video Playlist
            </h2>
          </div>
        </div>

        <span className="font-mono text-[11px] text-[#7C786F]">
          {playlist?.length || 0} VIDEOS
        </span>
      </div>

      {!hasItems ? (
        <p className="text-[#9E9A90] text-sm">
          No playlist generated for this course.
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {playlist.map((video, idx) => (
            <PlaylistVideoItem key={idx} video={video} index={idx + 1} />
          ))}
        </div>
      )}
    </section>
  );
}
