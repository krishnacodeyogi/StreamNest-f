"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { videoApi } from "@/lib/api";
import VideoGrid from "@/components/video/VideoGrid";

const categories = ["All", "Technology", "Gaming", "Music", "Education", "Entertainment", "Sports", "News", "Podcasts"];

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { data, isLoading } = useQuery({
    queryKey: ["videos", selectedCategory],
    queryFn: () =>
      videoApi.getVideos(selectedCategory !== "All" ? { category: selectedCategory } : {}).then((r) => r.data.data),
  });

  const { data: trendingData } = useQuery({
    queryKey: ["trending"],
    queryFn: () => videoApi.getTrending().then((r) => r.data.data),
  });

  return (
    <div>
      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === cat
                ? "bg-white text-zinc-900"
                : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Trending section */}
      {trendingData?.videos?.length > 0 && selectedCategory === "All" && (
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-4 text-zinc-100">Trending Now</h2>
          <VideoGrid videos={trendingData.videos.slice(0, 4)} />
        </section>
      )}

      {/* Main feed */}
      <section>
        <h2 className="text-xl font-bold mb-4 text-zinc-100">
          {selectedCategory === "All" ? "Latest Videos" : selectedCategory}
        </h2>
        <VideoGrid videos={data?.videos} loading={isLoading} />
      </section>
    </div>
  );
}
