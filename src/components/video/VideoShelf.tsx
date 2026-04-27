"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import VideoCard from "./VideoCard";
import VideoCardSkeleton from "./VideoCardSkeleton";
import type { Video } from "@/types";

interface VideoShelfProps {
  title: string;
  videos?: Video[];
  loading?: boolean;
  viewAllLabel?: string;
  onViewAll?: () => void;
}

export default function VideoShelf({ title, videos, loading, onViewAll }: VideoShelfProps) {
  if (!loading && !videos?.length) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-zinc-100">{title}</h2>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition-colors"
          >
            View all <ChevronRight size={14} />
          </button>
        )}
      </div>
      <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-72 shrink-0">
                <VideoCardSkeleton />
              </div>
            ))
          : videos!.map((video) => (
              <div key={video._id} className="w-72 shrink-0">
                <VideoCard video={video} />
              </div>
            ))}
      </div>
    </div>
  );
}
