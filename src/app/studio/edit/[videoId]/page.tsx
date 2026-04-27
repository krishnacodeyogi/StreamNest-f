"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { videoApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const categories = ["Technology", "Gaming", "Music", "Education", "Entertainment", "Sports", "News", "Podcasts"];

export default function EditVideoPage() {
  const { videoId } = useParams<{ videoId: string }>();
  const router = useRouter();
  const [form, setForm] = useState({ title: "", description: "", category: "", tags: "", visibility: "public", allowComments: true });

  const { data } = useQuery({
    queryKey: ["video", videoId],
    queryFn: () => videoApi.getVideoById(videoId).then((r) => r.data.data),
  });

  useEffect(() => {
    if (data?.video) {
      const v = data.video;
      setForm({
        title: v.title || "",
        description: v.description || "",
        category: v.categoryId?.slug || "",
        tags: v.tags?.join(", ") || "",
        visibility: v.visibility || "public",
        allowComments: v.allowComments !== false,
      });
    }
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      return videoApi.updateVideo(videoId, fd);
    },
    onSuccess: () => router.push("/studio/videos"),
  });

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Video</h1>
      <form onSubmit={(e) => { e.preventDefault(); updateMutation.mutate(); }} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">Title</label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:outline-none resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full h-9 rounded-md border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 focus:outline-none">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c} value={c.toLowerCase()}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Visibility</label>
            <select value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value })}
              className="w-full h-9 rounded-md border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 focus:outline-none">
              <option value="public">Public</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">Tags</label>
          <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="tag1, tag2" />
        </div>
        <div className="flex gap-3">
          <Button type="submit" variant="primary" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/studio/videos")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
