"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { videoApi } from "@/lib/api";
import VideoGrid from "@/components/video/VideoGrid";

const categoryCards = [
  { name: "Technology", slug: "technology", color: "from-blue-600 to-blue-800", icon: "💻" },
  { name: "Gaming", slug: "gaming", color: "from-purple-600 to-purple-800", icon: "🎮" },
  { name: "Music", slug: "music", color: "from-pink-600 to-pink-800", icon: "🎵" },
  { name: "Education", slug: "education", color: "from-green-600 to-green-800", icon: "📚" },
  { name: "Entertainment", slug: "entertainment", color: "from-yellow-600 to-yellow-800", icon: "🎬" },
  { name: "Sports", slug: "sports", color: "from-red-600 to-red-800", icon: "⚽" },
  { name: "News", slug: "news", color: "from-zinc-600 to-zinc-800", icon: "📰" },
  { name: "Podcasts", slug: "podcasts", color: "from-teal-600 to-teal-800", icon: "🎙️" },
];

export default function ExplorePage() {
  const { data, isLoading } = useQuery({
    queryKey: ["trending"],
    queryFn: () => videoApi.getTrending().then((r) => r.data.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Explore</h1>

      {/* Category grid */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold mb-4 text-zinc-300">Browse Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {categoryCards.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className={`relative bg-gradient-to-br ${cat.color} rounded-xl p-4 h-24 flex items-end overflow-hidden hover:scale-105 transition-transform`}
            >
              <span className="absolute top-3 right-3 text-3xl">{cat.icon}</span>
              <span className="font-semibold text-white">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section>
        <h2 className="text-lg font-semibold mb-4 text-zinc-300">Trending Videos</h2>
        <VideoGrid videos={data?.videos} loading={isLoading} />
      </section>
    </div>
  );
}
