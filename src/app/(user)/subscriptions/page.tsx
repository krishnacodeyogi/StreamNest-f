"use client";

import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/lib/api";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatViews, getInitials } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function SubscriptionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["my-subscriptions"],
    queryFn: () => subscriptionApi.getMySubscriptions().then((r) => r.data.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Subscriptions</h1>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <Skeleton className="h-16 w-16 rounded-full" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </div>
      ) : data?.subscriptions?.length === 0 ? (
        <div className="text-center py-20 text-zinc-500">
          <p>You haven&apos;t subscribed to any channels yet</p>
          <Link href="/explore" className="text-blue-400 hover:underline mt-2 block">Explore channels</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {data?.subscriptions?.map((sub: any) => (
            <Link
              key={sub._id}
              href={`/channel/${sub.channelId?.username}`}
              className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-zinc-800 transition-colors text-center"
            >
              <Avatar className="h-16 w-16">
                <AvatarImage src={sub.channelId?.avatarUrl} />
                <AvatarFallback>{getInitials(sub.channelId?.name || "U")}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium text-zinc-200 line-clamp-1">{sub.channelId?.name}</p>
                <p className="text-xs text-zinc-500">{formatViews(sub.channelId?.subscribersCount || 0)} subs</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
