"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock, BarChart2, ArrowRight } from "lucide-react";
import Link from "next/link";

const courses = [
  {
    slug: "price-action-basics",
    title: "Price Action Basics",
    description: "Master candlestick patterns, support/resistance, and trend identification for F&O trading.",
    lessons: 5,
    duration: "2.5 hrs",
    level: "Beginner",
    icon: "📊",
    gradient: "from-[#6366f1] to-[#8b5cf6]",
  },
  {
    slug: "options-strategies",
    title: "Options Strategies",
    description: "Learn Bull Call Spreads, Iron Condors, Straddles and more with real NIFTY/BANKNIFTY examples.",
    lessons: 5,
    duration: "3 hrs",
    level: "Intermediate",
    icon: "🎯",
    gradient: "from-[#f59e0b] to-[#f97316]",
  },
  {
    slug: "risk-management",
    title: "Risk Management",
    description: "Position sizing, stop-loss strategies, and portfolio protection techniques for derivatives.",
    lessons: 4,
    duration: "2 hrs",
    level: "Beginner",
    icon: "🛡️",
    gradient: "from-[#22c55e] to-[#16a34a]",
  },
  {
    slug: "technical-indicators",
    title: "Technical Indicators",
    description: "EMA, RSI, MACD, Bollinger Bands — learn how to combine indicators for F&O entries.",
    lessons: 6,
    duration: "3.5 hrs",
    level: "Intermediate",
    icon: "📈",
    gradient: "from-[#ef4444] to-[#dc2626]",
  },
];

export default function LearnPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
          <BookOpen className="w-7 h-7 text-[#6366f1]" />
          Learn F&O Trading
        </h1>
        <p className="text-sm text-[#a1a1aa] mt-1">
          Free micro-courses built for Indian F&O traders
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map((course, i) => (
          <Link key={course.slug} href={`/learn/${course.slug}`}>
            <Card className="cursor-pointer hover:border-white/10 transition-all group row-enter h-full" style={{ animationDelay: `${i * 80}ms` }}>
              <CardContent className="space-y-4 pt-5">
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.gradient} flex items-center justify-center text-2xl`}>
                    {course.icon}
                  </div>
                  <Badge variant={course.level === "Beginner" ? "high" : "medium"} className="text-[10px]">
                    {course.level}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-[#fafafa] group-hover:text-[#6366f1] transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-[#a1a1aa] mt-1 leading-relaxed">{course.description}</p>
                </div>

                <div className="flex items-center gap-4 pt-2">
                  <div className="flex items-center gap-1 text-xs text-[#71717a]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{course.lessons} lessons</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-[#71717a]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{course.duration}</span>
                  </div>
                </div>

                <div className="flex items-center text-xs text-[#6366f1] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Start Learning <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
