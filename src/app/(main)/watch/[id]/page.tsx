"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { ThumbsUp, Share2, Clock, Flag } from "lucide-react";
import { videoApi, likeApi, subscriptionApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import VideoPlayer from "@/components/video/VideoPlayer";
import VideoCard from "@/components/video/VideoCard";
import CommentSection from "@/components/comment/CommentSection";
import { formatViews, timeAgo, getInitials } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function WatchPage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [showFullDesc, setShowFullDesc] = useState(false);

  const { data: videoData, isLoading } = useQuery({
    queryKey: ["video", id],
    queryFn: () => videoApi.getVideoById(id).then((r) => r.data.data),
  });

  const { data: relatedData } = useQuery({
    queryKey: ["related", id],
    queryFn: () => videoApi.getRelated(id).then((r) => r.data.data),
  });

  const { data: likeStatus } = useQuery({
    queryKey: ["like-status", id],
    queryFn: () => likeApi.checkIfLiked(id).then((r) => r.data.data),
    enabled: isAuthenticated,
  });

  const { data: subStatus } = useQuery({
    queryKey: ["sub-status", videoData?.video?.creatorId?._id],
    queryFn: () =>
      subscriptionApi.checkIfSubscribed(videoData.video.creatorId._id).then((r) => r.data.data),
    enabled: isAuthenticated && !!videoData?.video?.creatorId?._id,
  });

  const likeMutation = useMutation({
    mutationFn: () =>
      likeStatus?.liked ? likeApi.unlikeVideo(id) : likeApi.likeVideo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["like-status", id] });
      queryClient.invalidateQueries({ queryKey: ["video", id] });
    },
  });

  const subMutation = useMutation({
    mutationFn: (channelId: string) =>
      subStatus?.subscribed
        ? subscriptionApi.unsubscribe(channelId)
        : subscriptionApi.subscribe(channelId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sub-status", videoData?.video?.creatorId?._id] });
    },
  });

  const video = videoData?.video;

  if (isLoading) {
    return (
      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <Skeleton className="w-full video-aspect rounded-xl mb-4" />
          <Skeleton className="h-7 w-3/4 mb-2" />
          <Skeleton className="h-5 w-1/2 mb-4" />
        </div>
        <div className="w-80 shrink-0 space-y-4 hidden lg:block">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!video) return <div className="py-20 text-center text-zinc-500">Video not found</div>;

  return (
    <div className="flex gap-6 flex-col lg:flex-row">
      {/* Main content */}
      <div className="flex-1 min-w-0">
        <VideoPlayer
          url={video.videoUrl}
          thumbnail={video.thumbnailUrl}
          title={video.title}
          videoId={video._id}
        />

        {/* Title + actions */}
        <div className="mt-4">
          <h1 className="text-xl font-bold text-zinc-100 leading-snug mb-3">{video.title}</h1>

          <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div className="flex items-center gap-3 text-sm text-zinc-400">
              <span>{formatViews(video.viewsCount)} views</span>
              <span>•</span>
              <span>{timeAgo(video.publishedAt || video.createdAt)}</span>
              {video.categoryId && <Badge variant="secondary">{video.categoryId.name}</Badge>}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={likeStatus?.liked ? "primary" : "outline"}
                size="sm"
                onClick={() => isAuthenticated && likeMutation.mutate()}
                disabled={!isAuthenticated || likeMutation.isPending}
              >
                <ThumbsUp size={14} className="mr-1.5" />
                {formatViews(video.likesCount)}
              </Button>
              <Button variant="outline" size="sm">
                <Share2 size={14} className="mr-1.5" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Clock size={14} className="mr-1.5" />
                Save
              </Button>
            </div>
          </div>

          {/* Channel info */}
          <div className="flex items-center justify-between p-4 bg-zinc-900 rounded-xl mb-4">
            <Link
              href={`/channel/${video.creatorId?.username}`}
              className="flex items-center gap-3 hover:opacity-80"
            >
              <Avatar className="h-12 w-12">
                <AvatarImage src={video.creatorId?.avatarUrl} />
                <AvatarFallback>{getInitials(video.creatorId?.name || "U")}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-zinc-100">{video.creatorId?.name}</p>
                <p className="text-sm text-zinc-400">
                  {formatViews(video.creatorId?.subscribersCount || 0)} subscribers
                </p>
              </div>
            </Link>
            {isAuthenticated && user?._id !== video.creatorId?._id && (
              <Button
                variant={subStatus?.subscribed ? "outline" : "primary"}
                onClick={() => subMutation.mutate(video.creatorId._id)}
                disabled={subMutation.isPending}
              >
                {subStatus?.subscribed ? "Subscribed" : "Subscribe"}
              </Button>
            )}
          </div>

          {/* Description */}
          <div className="bg-zinc-900 rounded-xl p-4 mb-4">
            <p
              className={`text-sm text-zinc-300 whitespace-pre-line ${!showFullDesc && "line-clamp-3"}`}
            >
              {video.description || "No description"}
            </p>
            {video.description?.length > 200 && (
              <button
                onClick={() => setShowFullDesc(!showFullDesc)}
                className="text-sm text-zinc-400 hover:text-zinc-200 mt-1"
              >
                {showFullDesc ? "Show less" : "Show more"}
              </button>
            )}
            {video.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-3">
                {video.tags.map((tag: string) => (
                  <Badge key={tag} variant="outline" className="text-xs">#{tag}</Badge>
                ))}
              </div>
            )}
          </div>

          {/* Comments */}
          {video.allowComments && <CommentSection videoId={video._id} />}
        </div>
      </div>

      {/* Related sidebar */}
      <div className="w-full lg:w-80 shrink-0">
        <h3 className="font-semibold text-zinc-200 mb-4">Related Videos</h3>
        <div className="space-y-3">
          {relatedData?.videos?.map((v: any) => (
            <VideoCard key={v._id} video={v} />
          ))}
        </div>
      </div>
    </div>
  );
}
