"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { videoApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadCloud, X, Film } from "lucide-react";

const categories = ["Technology", "Gaming", "Music", "Education", "Entertainment", "Sports", "News", "Podcasts"];

export default function UploadPage() {
  const router = useRouter();
  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    tags: "",
    visibility: "public",
    allowComments: true,
    language: "en",
  });
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file);
      if (!form.title) {
        setForm((prev) => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, "") }));
      }
    }
  };

  const handleThumbChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile) return setError("Please select a video file");
    if (!form.title.trim()) return setError("Title is required");

    setUploading(true);
    setError("");
    setProgress(10);

    const formData = new FormData();
    formData.append("video", videoFile);
    if (thumbnailFile) formData.append("thumbnail", thumbnailFile);
    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("category", form.category);
    formData.append("tags", form.tags);
    formData.append("visibility", form.visibility);
    formData.append("allowComments", String(form.allowComments));
    formData.append("language", form.language);

    const progressInterval = setInterval(() => {
      setProgress((p) => Math.min(p + 5, 90));
    }, 1500);

    try {
      const res = await videoApi.uploadVideo(formData);
      clearInterval(progressInterval);
      setProgress(100);
      const videoId = res.data.data.video._id;
      setTimeout(() => router.push(`/watch/${videoId}`), 500);
    } catch (err: any) {
      clearInterval(progressInterval);
      setError(err.response?.data?.message || "Upload failed");
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Upload Video</h1>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg p-3 text-sm mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Video drop zone */}
        <div
          onClick={() => !videoFile && videoInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            videoFile ? "border-green-500/50 bg-green-500/5" : "border-zinc-700 hover:border-zinc-500 cursor-pointer"
          }`}
        >
          {videoFile ? (
            <div className="flex items-center justify-center gap-3">
              <Film size={24} className="text-green-400" />
              <div className="text-left">
                <p className="font-medium text-green-400">{videoFile.name}</p>
                <p className="text-sm text-zinc-400">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
              <button type="button" onClick={(e) => { e.stopPropagation(); setVideoFile(null); }} className="ml-auto">
                <X size={18} className="text-zinc-400 hover:text-white" />
              </button>
            </div>
          ) : (
            <>
              <UploadCloud size={40} className="mx-auto text-zinc-600 mb-3" />
              <p className="font-medium text-zinc-300">Click to select video file</p>
              <p className="text-sm text-zinc-500 mt-1">MP4, WebM, MOV up to 500MB</p>
            </>
          )}
          <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoChange} className="hidden" />
        </div>

        {/* Upload progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Uploading to Cloudinary...</span>
              <span className="text-zinc-300">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-600 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Title *</label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enter video title" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 resize-none"
              placeholder="Describe your video..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-9 rounded-md border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 focus:outline-none"
              >
                <option value="">Select category</option>
                {categories.map((c) => <option key={c} value={c.toLowerCase()}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1.5">Visibility</label>
              <select
                value={form.visibility}
                onChange={(e) => setForm({ ...form, visibility: e.target.value })}
                className="w-full h-9 rounded-md border border-zinc-700 bg-zinc-900 px-3 text-sm text-zinc-100 focus:outline-none"
              >
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
                <option value="private">Private</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Tags (comma separated)</label>
            <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="tech, tutorial, coding" />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1.5">Custom Thumbnail (optional)</label>
            <div className="flex gap-3 items-start">
              <input type="file" accept="image/*" ref={thumbInputRef} onChange={handleThumbChange} className="hidden" />
              <button type="button" onClick={() => thumbInputRef.current?.click()}
                className="px-3 py-1.5 border border-zinc-700 rounded-md text-sm text-zinc-300 hover:bg-zinc-800">
                Choose Image
              </button>
              {thumbnailPreview && (
                <img src={thumbnailPreview} alt="Thumbnail" className="h-16 rounded-md object-cover" />
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="allowComments"
              checked={form.allowComments}
              onChange={(e) => setForm({ ...form, allowComments: e.target.checked })}
              className="rounded"
            />
            <label htmlFor="allowComments" className="text-sm text-zinc-300">Allow comments</label>
          </div>
        </div>

        <div className="flex gap-3">
          <Button type="submit" variant="primary" disabled={uploading || !videoFile}>
            {uploading ? "Uploading..." : "Upload Video"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/studio")}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
