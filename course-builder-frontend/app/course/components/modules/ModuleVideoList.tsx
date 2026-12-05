"use client";

import { ModuleVideo } from "../../types/module";
import { VideoItem } from "./VideoItem";

interface Props {
  videos: ModuleVideo[];
}

export function ModuleVideoList({ videos }: Props) {
  if (!videos || videos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#2A2925] bg-[#111110] p-4 text-xs text-[#8E8A80]">
        No videos assigned to this module.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {videos.map((video, i) => (
        <VideoItem key={i} video={video} index={i + 1} />
      ))}
    </div>
  );
}
