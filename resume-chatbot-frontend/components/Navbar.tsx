"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiOutlineChat, HiOutlineCog, HiOutlineSparkles } from "react-icons/hi";

export default function Navbar() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #6c63ff, #a855f7)",
            }}
          >
            <HiOutlineSparkles className="text-white text-lg" />
          </div>
          <span className="font-bold text-lg gradient-text">ResumeAI</span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-4">
          <Link
            href="/chat"
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              pathname === "/chat"
                ? "bg-[rgba(108,99,255,0.15)] text-[#6c63ff]"
                : "text-[#a0a0b8] hover:text-white hover:bg-[rgba(255,255,255,0.05)]"
            }`}
          >
            <HiOutlineChat className="text-lg" />
            <span>Chat</span>
          </Link>

          {!isAdmin && (
            <Link
              href="/admin/login"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-[#a0a0b8] hover:text-white hover:bg-[rgba(255,255,255,0.05)] transition-all duration-300"
            >
              <HiOutlineCog className="text-lg" />
              <span>Admin</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
