"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ScanSearch,
  Wrench,
  Star,
  GraduationCap,
  CreditCard,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Activity,
  PieChart,
  Calculator,
  Layers,
  Flame,
} from "lucide-react";
import { useState } from "react";

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  ScanSearch,
  Wrench,
  Star,
  GraduationCap,
  CreditCard,
};

const scannerIcons: Record<string, React.ElementType> = {
  "Day Gainers": TrendingUp,
  "Day Losers": TrendingDown,
  "High Volume": BarChart3,
  "Swing Signals": Activity,
  "Sector Rotation": PieChart,
};

const toolIcons: Record<string, React.ElementType> = {
  "Margin Calculator": Calculator,
  "Strategy Builder": Layers,
  "OI Heatmap": Flame,
};

interface NavItem {
  label: string;
  href?: string;
  icon: string;
  children?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  {
    label: "Scanners",
    icon: "ScanSearch",
    children: [
      { label: "Day Gainers", href: "/scanners/gainers" },
      { label: "Day Losers", href: "/scanners/losers" },
      { label: "High Volume", href: "/scanners/high-volume" },
      { label: "Swing Signals", href: "/scanners/swing" },
      { label: "Sector Rotation", href: "/scanners/sectors" },
    ],
  },
  {
    label: "Tools",
    icon: "Wrench",
    children: [
      { label: "Margin Calculator", href: "/tools/margin-calculator" },
      { label: "Strategy Builder", href: "/tools/strategy-builder" },
      { label: "OI Heatmap", href: "/tools/oi-heatmap" },
    ],
  },
  { label: "Watchlist", href: "/watchlist", icon: "Star" },
  { label: "Learn", href: "/learn", icon: "GraduationCap" },
  { label: "Pricing", href: "/pricing", icon: "CreditCard" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);

  const isCollapsed = !hovered;

  return (
    <aside
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setExpanded(null);
      }}
      className={cn(
        "hidden md:flex flex-col fixed left-0 top-16 bottom-0 z-40 border-r border-white/6 transition-all duration-300 ease-out",
        "bg-[rgba(24,24,27,0.7)] backdrop-blur-2xl",
        isCollapsed ? "w-16" : "w-60"
      )}
    >
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const Icon = iconMap[item.icon] || LayoutDashboard;
          const isActive = item.href
            ? pathname === item.href
            : item.children?.some((c) => pathname.startsWith(c.href));
          const isExpanded = expanded === item.label;

          if (item.children) {
            return (
              <div key={item.label}>
                <button
                  onClick={() =>
                    setExpanded(isExpanded ? null : item.label)
                  }
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all duration-200 relative group",
                    isActive
                      ? "text-[#fafafa] bg-white/5"
                      : "text-[#a1a1aa] hover:text-[#fafafa] hover:bg-white/5"
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full gradient-bg" />
                  )}
                  <Icon className="w-5 h-5 shrink-0" />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 transition-transform",
                          isExpanded && "rotate-180"
                        )}
                      />
                    </>
                  )}
                </button>
                {!isCollapsed && isExpanded && (
                  <div className="ml-4 border-l border-white/6 space-y-0.5 py-1">
                    {item.children.map((child) => {
                      const SubIcon =
                        scannerIcons[child.label] ||
                        toolIcons[child.label] ||
                        LayoutDashboard;
                      const isChildActive = pathname === child.href;
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            "flex items-center gap-2.5 px-4 py-2 text-sm transition-colors",
                            isChildActive
                              ? "text-[#fafafa] bg-white/5"
                              : "text-[#71717a] hover:text-[#fafafa] hover:bg-white/3"
                          )}
                        >
                          <SubIcon className="w-4 h-4 shrink-0" />
                          <span>{child.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href!}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 text-sm transition-all duration-200 relative group",
                isActive
                  ? "text-[#fafafa] bg-white/5"
                  : "text-[#a1a1aa] hover:text-[#fafafa] hover:bg-white/5"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full gradient-bg" />
              )}
              <Icon className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
