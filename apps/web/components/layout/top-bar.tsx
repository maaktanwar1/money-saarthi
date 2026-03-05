"use client";

import Link from "next/link";
import { Search, Command } from "lucide-react";

export function TopBar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-white/6 bg-[rgba(9,9,11,0.8)] backdrop-blur-2xl">
      <div className="flex items-center justify-between h-full px-4 md:px-6">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-white font-bold text-sm">
            ₹
          </div>
          <span className="text-lg font-bold hidden sm:block">
            Money <span className="gradient-text">Saarthi</span>
          </span>
        </Link>

        {/* Center links (desktop) */}
        <nav className="hidden lg:flex items-center gap-6">
          <Link
            href="/dashboard"
            className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/scanners/gainers"
            className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors"
          >
            Scanners
          </Link>
          <Link
            href="/tools/margin-calculator"
            className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors"
          >
            Tools
          </Link>
          <Link
            href="/learn"
            className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors"
          >
            Learn
          </Link>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Command palette trigger */}
          <button className="hidden md:flex items-center gap-2 h-9 px-3 rounded-lg border border-white/10 bg-white/5 text-sm text-[#71717a] hover:text-[#a1a1aa] hover:border-white/15 transition-all">
            <Search className="w-4 h-4" />
            <span>Search...</span>
            <kbd className="ml-4 flex items-center gap-0.5 text-[10px] border border-white/10 rounded px-1.5 py-0.5">
              <Command className="w-3 h-3" />K
            </kbd>
          </button>

          {/* Token badge */}
          <div className="hidden sm:flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white/5 border border-white/8">
            <span className="text-[10px] font-medium uppercase tracking-wider text-[#71717a]">
              Tokens
            </span>
            <span className="font-mono text-sm font-semibold text-[#fafafa]">
              50
            </span>
          </div>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6366f1] to-[#a855f7] flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:opacity-80 transition-opacity">
            A
          </div>
        </div>
      </div>
    </header>
  );
}
