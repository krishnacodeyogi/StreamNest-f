import Link from "next/link";
import Image from "next/image";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatViews, formatDuration, timeAgo, getInitials } from "@/lib/utils";
import type { Video } from "@/types";

interface VideoCardProps {
  video: Video;
}

export default function VideoCard({ video }: VideoCardProps) {
  return (
    <Link href={`/watch/${video._id}`} className="group block">
      {/* Thumbnail */}
      <div className="relative video-aspect bg-zinc-800 rounded-xl overflow-hidden mb-3">
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
            <span className="text-zinc-600 text-4xl">▶</span>
          </div>
        )}
        {/* Duration badge */}
        {video.duration > 0 && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
            {formatDuration(video.duration)}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex gap-3">
        <Link href={`/channel/${video.creatorId?.username}`} onClick={(e) => e.stopPropagation()}>
          <Avatar className="h-9 w-9 shrink-0 mt-0.5">
            <AvatarImage src={video.creatorId?.avatarUrl} />
            <AvatarFallback className="text-xs">{getInitials(video.creatorId?.name || "U")}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-zinc-100 line-clamp-2 leading-snug mb-1">
            {video.title}
          </h3>
          <Link
            href={`/channel/${video.creatorId?.username}`}
            className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            {video.creatorId?.name}
          </Link>
          <div className="flex items-center gap-1 text-xs text-zinc-500 mt-0.5">
            <span>{formatViews(video.viewsCount)} views</span>
            <span>•</span>
            <span>{timeAgo(video.publishedAt || video.createdAt)}</span>
          </div>
          {video.categoryId && (
            <Badge variant="secondary" className="mt-1.5 text-xs py-0">
              {video.categoryId.name}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
