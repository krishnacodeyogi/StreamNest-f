"use client";

import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Video, Flag } from "lucide-react";

export default function AdminDashboard() {
  const { data: usersData } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => adminApi.getUsers({ limit: 1 }).then((r) => r.data.data),
  });
  const { data: videosData } = useQuery({
    queryKey: ["admin-videos"],
    queryFn: () => adminApi.getVideos({ limit: 1 }).then((r) => r.data.data),
  });
  const { data: reportsData } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: () => adminApi.getReports({ status: "pending", limit: 1 }).then((r) => r.data.data),
  });

  const stats = [
    { label: "Total Users", value: usersData?.pagination?.total || 0, icon: Users, color: "text-blue-400" },
    { label: "Total Videos", value: videosData?.pagination?.total || 0, icon: Video, color: "text-green-400" },
    { label: "Pending Reports", value: reportsData?.pagination?.total || 0, icon: Flag, color: "text-red-400" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Platform Overview</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
    </div>
  );
}
