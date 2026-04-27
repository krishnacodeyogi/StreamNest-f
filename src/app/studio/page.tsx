"use client";

import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, ThumbsUp, MessageSquare, Users } from "lucide-react";

export default function StudioDashboard() {
  const { user } = useAuthStore();

  const stats = [
    { label: "Total Videos", value: user?.totalVideos || 0, icon: Eye, color: "text-blue-400" },
    { label: "Subscribers", value: user?.subscribersCount || 0, icon: Users, color: "text-green-400" },
    { label: "Subscriptions", value: user?.subscriptionsCount || 0, icon: ThumbsUp, color: "text-yellow-400" },
    { label: "Comments", value: 0, icon: MessageSquare, color: "text-purple-400" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Dashboard</h1>
      <p className="text-zinc-400 text-sm mb-6">Welcome back, {user?.name}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-400">{label}</p>
                  <p className="text-3xl font-bold mt-1">{value.toLocaleString()}</p>
                </div>
                <Icon size={28} className={color} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="font-semibold mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <a href="/studio/upload" className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors">
            Upload Video
          </a>
          <a href="/studio/videos" className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm font-medium transition-colors">
            Manage Videos
          </a>
          <a href={`/channel/${user?.username}`} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg text-sm font-medium transition-colors">
            View Channel
          </a>
        </div>
      </div>
    </div>
  );
}
