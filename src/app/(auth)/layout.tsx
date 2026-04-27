import Link from "next/link";
import { Video } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <header className="flex items-center h-14 px-6 border-b border-zinc-800">
        <Link href="/" className="flex items-center gap-1.5 font-bold text-lg text-white">
          <Video size={22} className="text-red-500" />
          <span>StreamNest</span>
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center p-6">
        {children}
      </main>
    </div>
  );
}
