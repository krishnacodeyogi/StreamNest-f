"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { videoApi } from "@/lib/api";
import VideoGrid from "@/components/video/VideoGrid";

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const category = slug.charAt(0).toUpperCase() + slug.slice(1);

  const { data, isLoading } = useQuery({
    queryKey: ["videos", "category", slug],
    queryFn: () => videoApi.getVideos({ category: slug }).then((r) => r.data.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">{category}</h1>
      <p className="text-zinc-400 mb-6 text-sm">{data?.pagination?.total || 0} videos</p>
      <VideoGrid videos={data?.videos} loading={isLoading} />
    </div>
  );
}
