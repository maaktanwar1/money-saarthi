"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ScanSearch,
  Wrench,
  GraduationCap,
  MoreHorizontal,
} from "lucide-react";

const tabs = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Scanners", href: "/scanners/gainers", icon: ScanSearch },
  { label: "Tools", href: "/tools/margin-calculator", icon: Wrench },
  { label: "Learn", href: "/learn", icon: GraduationCap },
  { label: "More", href: "/watchlist", icon: MoreHorizontal },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-16 border-t border-white/6 bg-[rgba(9,9,11,0.95)] backdrop-blur-2xl">
      <div className="flex items-center justify-around h-full px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            pathname === tab.href ||
            (tab.label === "Scanners" && pathname.startsWith("/scanners")) ||
            (tab.label === "Tools" && pathname.startsWith("/tools")) ||
            (tab.label === "Learn" && pathname.startsWith("/learn"));

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-colors",
                isActive
                  ? "text-[#fafafa]"
                  : "text-[#71717a] active:text-[#a1a1aa]"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive && "text-[#6366f1]")} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
