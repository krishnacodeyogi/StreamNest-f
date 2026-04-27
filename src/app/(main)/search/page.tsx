"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { searchApi } from "@/lib/api";
import VideoGrid from "@/components/video/VideoGrid";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { getInitials, formatViews } from "@/lib/utils";
import type { User } from "@/types";

function SearchContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const [activeTab, setActiveTab] = useState<"videos" | "channels">("videos");

  const { data, isLoading } = useQuery({
    queryKey: ["search", q],
    queryFn: () => searchApi.searchAll(q).then((r) => r.data.data),
    enabled: !!q,
  });

  if (!q) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <p>Enter a search query to find videos and channels</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Results for &quot;{q}&quot;</h1>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-zinc-800 mb-6">
        <button
          onClick={() => setActiveTab("videos")}
          className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
            activeTab === "videos" ? "border-white text-white" : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Videos {data?.videos?.length ? `(${data.videos.length})` : ""}
        </button>
        <button
          onClick={() => setActiveTab("channels")}
          className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
            activeTab === "channels" ? "border-white text-white" : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Channels {data?.channels?.length ? `(${data.channels.length})` : ""}
        </button>
      </div>

      {activeTab === "videos" ? (
        <VideoGrid videos={data?.videos} loading={isLoading} />
      ) : (
        <div className="space-y-3">
          {data?.channels?.map((channel: User) => (
            <Link
              key={channel._id}
              href={`/channel/${channel.username}`}
              className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 transition-colors"
            >
              <Avatar className="h-16 w-16">
                <AvatarImage src={channel.avatarUrl} />
                <AvatarFallback>{getInitials(channel.name)}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold text-zinc-100">{channel.name}</h3>
                <p className="text-sm text-zinc-400">@{channel.username}</p>
                <p className="text-sm text-zinc-500">{formatViews(channel.subscribersCount)} subscribers</p>
              </div>
            </Link>
          ))}
          {!isLoading && (!data?.channels || data.channels.length === 0) && (
            <p className="text-zinc-500 py-10 text-center">No channels found</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-4">Loading search results...</div>}>
      <SearchContent />
    </Suspense>
  );
}
