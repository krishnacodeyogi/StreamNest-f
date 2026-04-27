"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { historyApi } from "@/lib/api";
import VideoCard from "@/components/video/VideoCard";
import VideoCardSkeleton from "@/components/video/VideoCardSkeleton";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export default function HistoryPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: () => historyApi.getHistory().then((r) => r.data.data),
  });

  const clearMutation = useMutation({
    mutationFn: () => historyApi.clearHistory(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["history"] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Watch History</h1>
        {data?.history?.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => clearMutation.mutate()}
            disabled={clearMutation.isPending}
          >
            <Trash2 size={14} className="mr-1.5" />
            Clear History
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <VideoCardSkeleton key={i} />)}
        </div>
      ) : data?.history?.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">No watch history yet</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data?.history?.map((item: any) =>
            item.videoId ? <VideoCard key={item._id} video={item.videoId} /> : null
          )}
        </div>
      )}
    </div>
  );
}
