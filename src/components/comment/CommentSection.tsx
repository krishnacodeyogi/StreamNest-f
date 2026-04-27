"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { commentApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { timeAgo, getInitials } from "@/lib/utils";
import type { Comment } from "@/types";

export default function CommentSection({ videoId }: { videoId: string }) {
  const [newComment, setNewComment] = useState("");
  const { user, isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["comments", videoId],
    queryFn: () => commentApi.getComments(videoId).then((r) => r.data.data),
  });

  const addMutation = useMutation({
    mutationFn: (text: string) => commentApi.addComment({ videoId, text }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", videoId] });
      setNewComment("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => commentApi.deleteComment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["comments", videoId] }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) addMutation.mutate(newComment.trim());
  };

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-4">
        {data?.pagination?.total || 0} Comments
      </h3>

      {isAuthenticated && user && (
        <form onSubmit={handleSubmit} className="flex gap-3 mb-6">
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarImage src={user.avatarUrl} />
            <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full bg-transparent border-b border-zinc-700 focus:border-zinc-400 outline-none pb-1 text-sm text-zinc-100 placeholder:text-zinc-500"
            />
            {newComment && (
              <div className="flex justify-end gap-2 mt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setNewComment("")}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={addMutation.isPending}>
                  Comment
                </Button>
              </div>
            )}
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="h-9 w-9 rounded-full bg-zinc-800 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-1/4 bg-zinc-800 rounded" />
                <div className="h-3 w-3/4 bg-zinc-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {data?.comments?.map((comment: Comment) => (
            <div key={comment._id} className="flex gap-3">
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={comment.userId?.avatarUrl} />
                <AvatarFallback className="text-xs">{getInitials(comment.userId?.name || "U")}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-zinc-200">{comment.userId?.name}</span>
                  <span className="text-xs text-zinc-500">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-zinc-300">{comment.text}</p>
                {user && comment.userId?._id === user._id && (
                  <button
                    onClick={() => deleteMutation.mutate(comment._id)}
                    className="text-xs text-red-400 hover:text-red-300 mt-1"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
