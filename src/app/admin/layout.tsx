"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { LayoutDashboard, Users, Video, Flag, Tag, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

const adminNav = [
  { href: "/admin", icon: LayoutDashboard, label: "Overview" },
  { href: "/admin/users", icon: Users, label: "Users" },
  { href: "/admin/videos", icon: Video, label: "Videos" },
  { href: "/admin/reports", icon: Flag, label: "Reports" },
  { href: "/admin/categories", icon: Tag, label: "Categories" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
    else if (user && user.role !== "admin") router.push("/");
  }, [isAuthenticated, user]);

  if (!isAuthenticated || !user) return null;

  return (
    <div className="min-h-screen bg-zinc-950 flex">
      <aside className="fixed left-0 top-0 bottom-0 w-56 bg-zinc-900 border-r border-zinc-800 flex flex-col">
        <div className="flex items-center gap-2 px-4 h-14 border-b border-zinc-800">
          <Shield size={20} className="text-red-500" />
          <span className="font-bold">Admin Panel</span>
        </div>
        <nav className="flex-1 py-2">
          {adminNav.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 text-sm transition-colors",
                pathname === href ? "bg-zinc-800 text-white font-medium" : "text-zinc-400 hover:text-white hover:bg-zinc-800"
              )}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-zinc-800">
          <Link href="/" className="text-xs text-zinc-500 hover:text-zinc-300">← Back to StreamNest</Link>
        </div>
      </aside>
      <main className="ml-56 flex-1 p-6">{children}</main>
    </div>
  );
}
