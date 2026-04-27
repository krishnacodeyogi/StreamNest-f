"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { formatViews, timeAgo } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { Video } from "@/types";

export default function AdminVideosPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-videos-list"],
    queryFn: () => adminApi.getVideos({ limit: 50 }).then((r) => r.data.data),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => adminApi.updateVideoStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-videos-list"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteVideo(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-videos-list"] }),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Videos ({data?.pagination?.total || 0})</h1>
      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800 text-left text-sm font-medium text-zinc-400">
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3 hidden md:table-cell">Creator</th>
                <th className="px-4 py-3 hidden lg:table-cell">Views</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.videos?.map((video: Video) => (
                <tr key={video._id} className="border-b border-zinc-800 hover:bg-zinc-800/50">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium line-clamp-1">{video.title}</p>
                    <p className="text-xs text-zinc-500">{timeAgo(video.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-400 hidden md:table-cell">
                    {(video.creatorId as any)?.name || "—"}
                  </td>
                  <td className="px-4 py-3 text-sm text-zinc-400 hidden lg:table-cell">
                    {formatViews(video.viewsCount)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                      video.status === "published" ? "bg-green-500/20 text-green-400" :
                      video.status === "blocked" ? "bg-red-500/20 text-red-400" :
                      "bg-yellow-500/20 text-yellow-400"
                    }`}>{video.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => statusMutation.mutate({ id: video._id, status: video.status === "blocked" ? "published" : "blocked" })}
                      >
                        {video.status === "blocked" ? "Unblock" : "Block"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => confirm("Delete?") && deleteMutation.mutate(video._id)}
                      >
                        Delete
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
