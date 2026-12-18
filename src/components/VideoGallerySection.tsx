"use client";

import { Film } from "lucide-react";
import type { VideoReelItem } from "@/lib/defaults";

export function VideoGallerySection({
  videos,
  maxItems,
}: {
  videos: VideoReelItem[];
  maxItems?: number;
}) {
  const list = maxItems ? videos.slice(0, maxItems) : videos;

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((video) => (
        <div
          key={video.id}
          className="flex flex-col overflow-hidden rounded-3xl border border-[#eadfce] bg-white shadow-sm transition hover:shadow-lg"
        >
          <div className="relative aspect-[9/12] bg-[#162819]">
            <video
              src={video.src}
              poster={video.poster}
              controls
              playsInline
              preload="none"
              onPlay={(e) => {
                const current = e.currentTarget;
                document.querySelectorAll("video").forEach((el) => {
                  if (el !== current && !el.paused) {
                    el.pause();
                  }
                });
              }}
              className="h-full w-full object-cover"
            >
              Your browser does not support HTML5 video playback.
            </video>
            <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
              <Film className="h-3 w-3 text-[#E6A83A]" />
              Reel
            </span>
          </div>
          <div className="p-4">
            <h3 className="font-serif-display text-lg font-bold text-[#1F1610]">
              {video.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#645549]">
              {video.caption}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
