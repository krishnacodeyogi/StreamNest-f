"use client";

import { useQuery } from "@tanstack/react-query";
import { savedApi } from "@/lib/api";
import VideoCard from "@/components/video/VideoCard";
import VideoCardSkeleton from "@/components/video/VideoCardSkeleton";

export default function WatchLaterPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["saved"],
    queryFn: () => savedApi.getMySaved().then((r) => r.data.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Watch Later</h1>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <VideoCardSkeleton key={i} />)}
        </div>
      ) : data?.saved?.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">No saved videos</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data?.saved?.map((item: any) =>
            item.videoId ? <VideoCard key={item._id} video={item.videoId} /> : null
          )}
        </div>
      )}
    </div>
  );
}
