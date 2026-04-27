"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { userApi, subscriptionApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Video } from "@/types";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import VideoGrid from "@/components/video/VideoGrid";
import VideoShelf from "@/components/video/VideoShelf";
import { Skeleton } from "@/components/ui/skeleton";
import { formatViews, getInitials, timeAgo } from "@/lib/utils";
import {
  Globe,
  Twitter,
  Instagram,
  Share2,
  CheckCircle,
  CalendarDays,
  Video as VideoIcon,
  Eye,
} from "lucide-react";

type Tab = "home" | "videos" | "about";
type VideoSort = "latest" | "oldest" | "views" | "likes";

const SORT_LABELS: Record<VideoSort, string> = {
  latest: "Latest",
  oldest: "Oldest",
  views: "Most Viewed",
  likes: "Most Liked",
};

export default function ChannelPage() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [videoSort, setVideoSort] = useState<VideoSort>("latest");
  const [copied, setCopied] = useState(false);

  // Channel profile
  const { data: userData, isLoading } = useQuery({
    queryKey: ["channel", username],
    queryFn: () => userApi.getUserByUsername(username).then((r) => r.data.data),
  });

  const channel = userData?.user;

  // Latest videos (home shelf)
  const { data: latestData, isLoading: latestLoading } = useQuery({
    queryKey: ["channel-latest", channel?._id],
    queryFn: () =>
      userApi.getUserVideos(channel._id, { limit: 8, sort: "latest" }).then((r) => r.data.data),
    enabled: !!channel?._id,
  });

  // Popular videos (home shelf)
  const { data: popularData, isLoading: popularLoading } = useQuery({
    queryKey: ["channel-popular", channel?._id],
    queryFn: () =>
      userApi.getUserVideos(channel._id, { limit: 8, sort: "views" }).then((r) => r.data.data),
    enabled: !!channel?._id,
  });

  // Videos tab (with sort)
  const { data: videosData, isLoading: videosLoading } = useQuery({
    queryKey: ["channel-videos", channel?._id, videoSort],
    queryFn: () =>
      userApi.getUserVideos(channel._id, { limit: 24, sort: videoSort }).then((r) => r.data.data),
    enabled: !!channel?._id && activeTab === "videos",
  });

  // Subscription status
  const { data: subStatus } = useQuery({
    queryKey: ["sub-status", channel?._id],
    queryFn: () =>
      subscriptionApi.checkIfSubscribed(channel._id).then((r) => r.data.data),
    enabled: isAuthenticated && !!channel?._id,
  });

  const subMutation = useMutation({
    mutationFn: () =>
      subStatus?.subscribed
        ? subscriptionApi.unsubscribe(channel._id)
        : subscriptionApi.subscribe(channel._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sub-status", channel?._id] });
      queryClient.invalidateQueries({ queryKey: ["channel", username] });
    },
  });

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isOwner = isAuthenticated && currentUser?._id === channel?._id;

  // ─── Loading skeleton ────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div>
        <Skeleton className="w-full h-48 rounded-xl mb-0" />
        <div className="flex gap-4 px-4 -mt-10 mb-6">
          <Skeleton className="h-24 w-24 rounded-full shrink-0 ring-4 ring-zinc-950" />
          <div className="flex-1 pt-12 space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <Skeleton className="h-10 w-full rounded-lg mb-6" />
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="py-20 text-center text-zinc-500">Channel not found</div>
    );
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "home", label: "Home" },
    { key: "videos", label: "Videos" },
    { key: "about", label: "About" },
  ];

  return (
    <div>
      {/* ── Banner ─────────────────────────────────────────────────────── */}
      <div className="relative w-full h-48 bg-zinc-800 rounded-xl overflow-hidden">
        {channel.bannerUrl ? (
          <Image
            src={channel.bannerUrl}
            alt="Channel banner"
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-700 to-zinc-900" />
        )}
      </div>

      {/* ── Profile Hero ───────────────────────────────────────────────── */}
      <div className="flex items-end gap-4 px-2 -mt-10 mb-2 flex-wrap">
        <Avatar className="h-24 w-24 ring-4 ring-zinc-950 shrink-0">
          <AvatarImage src={channel.avatarUrl} />
          <AvatarFallback className="text-2xl bg-zinc-700">
            {getInitials(channel.name)}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0 pb-1 flex items-end justify-between gap-3 flex-wrap">
          {/* Name + handle */}
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-xl font-bold text-zinc-100 leading-tight">
                {channel.name}
              </h1>
              {channel.isVerified && (
                <CheckCircle size={16} className="text-blue-400 shrink-0" />
              )}
            </div>
            <p className="text-zinc-400 text-sm">@{channel.username}</p>
          </div>

          {/* CTA buttons */}
          <div className="flex items-center gap-2">
            {!isOwner && (
              <Button
                variant={subStatus?.subscribed ? "outline" : "primary"}
                onClick={() => subMutation.mutate()}
                disabled={subMutation.isPending}
                className="min-w-[110px]"
              >
                {subStatus?.subscribed ? "Subscribed" : "Subscribe"}
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 size={14} className="mr-1.5" />
              {copied ? "Copied!" : "Share"}
            </Button>
          </div>
        </div>
      </div>

      {/* ── Stats + Social Links ────────────────────────────────────────── */}
      <div className="px-2 mb-5 space-y-2">
        {/* Stats row */}
        <p className="text-zinc-400 text-sm">
          {formatViews(channel.subscribersCount)} subscribers
          {channel.totalVideos > 0 && (
            <> &nbsp;•&nbsp; {channel.totalVideos} videos</>
          )}
        </p>

        {/* Bio preview */}
        {channel.bio && (
          <p className="text-zinc-400 text-sm line-clamp-2 max-w-2xl">
            {channel.bio}
          </p>
        )}

        {/* Social links */}
        {(channel.socialLinks?.website ||
          channel.socialLinks?.twitter ||
          channel.socialLinks?.instagram) && (
          <div className="flex items-center gap-4 flex-wrap pt-1">
            {channel.socialLinks.website && (
              <a
                href={channel.socialLinks.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
              >
                <Globe size={13} />
                {channel.socialLinks.website.replace(/^https?:\/\//, "")}
              </a>
            )}
            {channel.socialLinks.twitter && (
              <a
                href={`https://twitter.com/${channel.socialLinks.twitter}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
              >
                <Twitter size={13} />@{channel.socialLinks.twitter}
              </a>
            )}
            {channel.socialLinks.instagram && (
              <a
                href={`https://instagram.com/${channel.socialLinks.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
              >
                <Instagram size={13} />@{channel.socialLinks.instagram}
              </a>
            )}
          </div>
        )}
      </div>

      {/* ── Tab Navigation ──────────────────────────────────────────────── */}
      <div className="flex gap-1 border-b border-zinc-800 mb-6 overflow-x-auto">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px whitespace-nowrap ${
              activeTab === key
                ? "border-white text-white"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── HOME TAB ────────────────────────────────────────────────────── */}
      {activeTab === "home" && (
        <div>
          <VideoShelf
            title="Latest Uploads"
            videos={latestData?.videos}
            loading={latestLoading}
            onViewAll={() => setActiveTab("videos")}
          />
          <VideoShelf
            title="Popular Videos"
            videos={
              popularData?.videos?.filter(
                (v: Video) => v.viewsCount > 0
              )
            }
            loading={popularLoading}
            onViewAll={() => {
              setVideoSort("views");
              setActiveTab("videos");
            }}
          />
          {!latestLoading && !latestData?.videos?.length && (
            <div className="py-20 text-center text-zinc-500">
              No videos yet
            </div>
          )}
        </div>
      )}

      {/* ── VIDEOS TAB ──────────────────────────────────────────────────── */}
      {activeTab === "videos" && (
        <div>
          {/* Sort bar */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <span className="text-xs text-zinc-500 mr-1">Sort by:</span>
            {(Object.keys(SORT_LABELS) as VideoSort[]).map((s) => (
              <button
                key={s}
                onClick={() => setVideoSort(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  videoSort === s
                    ? "bg-white text-zinc-900"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                {SORT_LABELS[s]}
              </button>
            ))}
          </div>
          <VideoGrid videos={videosData?.videos} loading={videosLoading} />
        </div>
      )}

      {/* ── ABOUT TAB ───────────────────────────────────────────────────── */}
      {activeTab === "about" && (
        <div className="max-w-2xl space-y-6">
          {/* Bio */}
          {channel.bio && (
            <div>
              <h3 className="text-sm font-semibold text-zinc-200 mb-2">
                About
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed whitespace-pre-wrap">
                {channel.bio}
              </p>
            </div>
          )}

          {/* Links */}
          {(channel.socialLinks?.website ||
            channel.socialLinks?.twitter ||
            channel.socialLinks?.instagram) && (
            <div>
              <h3 className="text-sm font-semibold text-zinc-200 mb-3">
                Links
              </h3>
              <div className="space-y-2.5">
                {channel.socialLinks.website && (
                  <a
                    href={channel.socialLinks.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-zinc-400 hover:text-white transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
                      <Globe size={14} />
                    </div>
                    <span>{channel.socialLinks.website}</span>
                  </a>
                )}
                {channel.socialLinks.twitter && (
                  <a
                    href={`https://twitter.com/${channel.socialLinks.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-zinc-400 hover:text-white transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
                      <Twitter size={14} />
                    </div>
                    <span>@{channel.socialLinks.twitter}</span>
                  </a>
                )}
                {channel.socialLinks.instagram && (
                  <a
                    href={`https://instagram.com/${channel.socialLinks.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-zinc-400 hover:text-white transition-colors group"
                  >
                    <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
                      <Instagram size={14} />
                    </div>
                    <span>@{channel.socialLinks.instagram}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Stats */}
          <div>
            <h3 className="text-sm font-semibold text-zinc-200 mb-3">Stats</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <CalendarDays size={14} className="text-zinc-500" />
                Joined {timeAgo(channel.createdAt)}
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <VideoIcon size={14} className="text-zinc-500" />
                {channel.totalVideos} videos uploaded
              </div>
              <div className="flex items-center gap-3 text-sm text-zinc-400">
                <Eye size={14} className="text-zinc-500" />
                {formatViews(channel.subscribersCount)} subscribers
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
