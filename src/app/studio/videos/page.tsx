"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/store/authStore";
import { userApi, videoApi } from "@/lib/api";
import Link from "next/link";
import Image from "next/image";
import { Edit2, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatViews, formatDuration, timeAgo } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { Video } from "@/types";

export default function StudioVideosPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["studio-videos", user?._id],
    queryFn: () => userApi.getUserVideos(user!._id, { limit: 50 }).then((r) => r.data.data),
    enabled: !!user?._id,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => videoApi.deleteVideo(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["studio-videos", user?._id] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Videos</h1>
        <Link href="/studio/upload">
          <Button variant="primary" size="sm">Upload New</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : data?.videos?.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <p>No videos yet. <Link href="/studio/upload" className="text-blue-400 hover:underline">Upload your first video</Link></p>
        </div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800 text-left">
                <th className="px-4 py-3 text-sm font-medium text-zinc-400">Video</th>
                <th className="px-4 py-3 text-sm font-medium text-zinc-400 hidden md:table-cell">Status</th>
                <th className="px-4 py-3 text-sm font-medium text-zinc-400 hidden lg:table-cell">Views</th>
                <th className="px-4 py-3 text-sm font-medium text-zinc-400 hidden lg:table-cell">Date</th>
                <th className="px-4 py-3 text-sm font-medium text-zinc-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.videos?.map((video: Video) => (
                <tr key={video._id} className="border-b border-zinc-800 hover:bg-zinc-800/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-16 h-9 bg-zinc-800 rounded overflow-hidden shrink-0">
                        {video.thumbnailUrl && (
                          <Image src={video.thumbnailUrl} alt={video.title} fill className="object-cover" />
                        )}
                        <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-white text-[10px] px-1 rounded">
                          {formatDuration(video.duration)}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-200 line-clamp-1">{video.title}</p>
                        <p className="text-xs text-zinc-500 capitalize">{video.visibility}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      video.status === "published" ? "bg-green-500/20 text-green-400" :
                      video.status === "blocked" ? "bg-red-500/20 text-red-400" :
                      "bg-yellow-500/20 text-yellow-400"
                    }`}>
                      {video.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-400 hidden lg:table-cell">
                    {formatViews(video.viewsCount)}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-500 hidden lg:table-cell">
                    {timeAgo(video.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/watch/${video._id}`}><Eye size={15} /></Link>
                      </Button>
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/studio/edit/${video._id}`}><Edit2 size={15} /></Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => confirm("Delete this video?") && deleteMutation.mutate(video._id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
