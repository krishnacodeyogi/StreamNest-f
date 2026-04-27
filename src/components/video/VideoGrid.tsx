import VideoCard from "./VideoCard";
import VideoCardSkeleton from "./VideoCardSkeleton";
import type { Video } from "@/types";

interface VideoGridProps {
  videos?: Video[];
  loading?: boolean;
  skeletonCount?: number;
}

export default function VideoGrid({ videos, loading, skeletonCount = 12 }: VideoGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <VideoCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-500">
        <p>No videos found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {videos.map((video) => (
        <VideoCard key={video._id} video={video} />
      ))}
    </div>
  );
}
