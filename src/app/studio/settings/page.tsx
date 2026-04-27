"use client";

import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function StudioSettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Channel Settings</h1>
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
        <div>
          <p className="text-sm text-zinc-400">Channel Name</p>
          <p className="font-medium">{user?.name}</p>
        </div>
        <div>
          <p className="text-sm text-zinc-400">Handle</p>
          <p className="font-medium">@{user?.username}</p>
        </div>
        <div>
          <p className="text-sm text-zinc-400">Bio</p>
          <p className="text-sm text-zinc-300">{user?.bio || "No bio set"}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/profile">Edit Profile</Link>
        </Button>
      </div>
    </div>
  );
}
