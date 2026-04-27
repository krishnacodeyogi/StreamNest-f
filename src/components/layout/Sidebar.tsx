"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home, Compass, TrendingUp, Heart, Clock, History,
  Settings, BookMarked, Users, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";

interface SidebarProps {
  collapsed: boolean;
}

const navItems = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/explore", icon: Compass, label: "Explore" },
  { href: "/search?q=trending", icon: TrendingUp, label: "Trending" },
];

const userNavItems = [
  { href: "/subscriptions", icon: Users, label: "Subscriptions" },
  { href: "/liked", icon: Heart, label: "Liked Videos" },
  { href: "/watch-later", icon: Clock, label: "Watch Later" },
  { href: "/history", icon: History, label: "History" },
];

const categories = ["Technology", "Gaming", "Music", "Education", "Entertainment", "Sports", "News", "Podcasts"];

export default function Sidebar({ collapsed }: SidebarProps) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();

  return (
    <aside
      className={cn(
        "fixed left-0 top-14 bottom-0 z-40 flex flex-col bg-zinc-950 border-r border-zinc-800 overflow-y-auto transition-all duration-300",
        collapsed ? "w-16" : "w-56"
      )}
    >
      <nav className="flex flex-col py-2">
        {navItems.map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-4 px-4 py-2.5 text-sm hover:bg-zinc-800 transition-colors",
              pathname === href ? "bg-zinc-800 text-white font-medium" : "text-zinc-400 hover:text-white"
            )}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </Link>
        ))}

        {isAuthenticated && (
          <>
            <div className={cn("border-t border-zinc-800 my-2", collapsed && "mx-2")} />
            {userNavItems.map(({ href, icon: Icon, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-4 px-4 py-2.5 text-sm hover:bg-zinc-800 transition-colors",
                  pathname === href ? "bg-zinc-800 text-white font-medium" : "text-zinc-400 hover:text-white"
                )}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </Link>
            ))}
          </>
        )}

        {!collapsed && (
          <>
            <div className="border-t border-zinc-800 my-2" />
            <p className="px-4 py-1 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Categories
            </p>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/category/${cat.toLowerCase()}`}
                className="flex items-center gap-4 px-4 py-2 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <BookMarked size={16} className="shrink-0" />
                <span>{cat}</span>
              </Link>
            ))}
          </>
        )}

        <div className={cn("border-t border-zinc-800 my-2", collapsed && "mx-2")} />
        <Link
          href="/settings"
          className="flex items-center gap-4 px-4 py-2.5 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          <Settings size={18} className="shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
      </nav>
    </aside>
  );
}
