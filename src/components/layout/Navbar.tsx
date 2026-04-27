"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Upload, Bell, Menu, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/store/authStore";
import { getInitials } from "@/lib/utils";

interface NavbarProps {
  onMenuToggle?: () => void;
}

export default function Navbar({ onMenuToggle }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center h-14 px-4 bg-zinc-950 border-b border-zinc-800 gap-4">
      {/* Left: Logo + menu */}
      <div className="flex items-center gap-2 min-w-[180px]">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
        >
          <Menu size={20} />
        </button>
        <Link href="/" className="flex items-center gap-1.5 font-bold text-lg text-white">
          <Video size={22} className="text-red-500" />
          <span>StreamNest</span>
        </Link>
      </div>

      {/* Center: Search */}
      <form onSubmit={handleSearch} className="flex-1 flex items-center max-w-xl mx-auto gap-2">
        <div className="relative flex-1">
          <Input
            type="text"
            placeholder="Search videos, channels..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10 bg-zinc-900 border-zinc-700 h-9"
          />
        </div>
        <button
          type="submit"
          className="h-9 px-4 bg-zinc-800 border border-zinc-700 rounded-md hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
        >
          <Search size={16} />
        </button>
      </form>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 min-w-[180px] justify-end">
        {isAuthenticated && user ? (
          <>
            {(user.role === "creator" || user.role === "admin") && (
              <Button variant="ghost" size="icon" asChild>
                <Link href="/studio/upload" title="Upload">
                  <Upload size={18} />
                </Link>
              </Button>
            )}
            <Button variant="ghost" size="icon" title="Notifications">
              <Bell size={18} />
            </Button>
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="rounded-full overflow-hidden"
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                  <AvatarFallback className="text-xs">{getInitials(user.name)}</AvatarFallback>
                </Avatar>
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-10 w-52 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl z-50 py-1">
                  <div className="px-4 py-2 border-b border-zinc-800">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-zinc-400">@{user.username}</p>
                  </div>
                  <Link href="/profile" className="block px-4 py-2 text-sm hover:bg-zinc-800" onClick={() => setShowUserMenu(false)}>Profile</Link>
                  {(user.role === "creator" || user.role === "admin") && (
                    <Link href="/studio" className="block px-4 py-2 text-sm hover:bg-zinc-800" onClick={() => setShowUserMenu(false)}>Studio</Link>
                  )}
                  {user.role === "admin" && (
                    <Link href="/admin" className="block px-4 py-2 text-sm hover:bg-zinc-800" onClick={() => setShowUserMenu(false)}>Admin Panel</Link>
                  )}
                  <Link href="/settings" className="block px-4 py-2 text-sm hover:bg-zinc-800" onClick={() => setShowUserMenu(false)}>Settings</Link>
                  <button
                    onClick={() => { logout(); setShowUserMenu(false); router.push("/"); }}
                    className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-zinc-800"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button variant="primary" size="sm" asChild>
              <Link href="/signup">Sign Up</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
