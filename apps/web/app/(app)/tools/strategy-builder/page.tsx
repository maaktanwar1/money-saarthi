"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Lock, ArrowRight } from "lucide-react";

const strategies = [
  { name: "Bull Call Spread", legs: 2, risk: "Limited", reward: "Limited", sentiment: "Bullish", complexity: "Beginner" },
  { name: "Bear Put Spread", legs: 2, risk: "Limited", reward: "Limited", sentiment: "Bearish", complexity: "Beginner" },
  { name: "Long Straddle", legs: 2, risk: "Limited", reward: "Unlimited", sentiment: "Volatile", complexity: "Beginner" },
  { name: "Iron Condor", legs: 4, risk: "Limited", reward: "Limited", sentiment: "Neutral", complexity: "Intermediate" },
  { name: "Butterfly Spread", legs: 3, risk: "Limited", reward: "Limited", sentiment: "Neutral", complexity: "Intermediate" },
  { name: "Jade Lizard", legs: 3, risk: "Limited", reward: "Limited", sentiment: "Bullish", complexity: "Advanced" },
];

export default function StrategyBuilderPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
          <Lightbulb className="w-7 h-7 text-[#f59e0b]" />
          Strategy Builder
        </h1>
        <p className="text-sm text-[#a1a1aa] mt-1">
          Build and backtest options strategies with real-time data
        </p>
      </div>

      {/* Coming Soon Banner */}
      <Card className="border-[#6366f1]/20 bg-[#6366f1]/5">
        <CardContent className="flex items-center gap-4 py-4">
          <div className="w-12 h-12 rounded-xl bg-[#6366f1]/10 flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#6366f1]" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-[#fafafa]">Phase 2 Feature — Coming Soon</h3>
            <p className="text-sm text-[#a1a1aa]">
              Full strategy builder with payoff diagrams, Greeks, and P&L simulation is under development.
            </p>
          </div>
          <Badge variant="default" className="bg-[#6366f1]/20 text-[#6366f1]">Phase 2</Badge>
        </CardContent>
      </Card>

      {/* Strategy Templates Preview */}
      <div>
        <h2 className="text-lg font-semibold text-[#fafafa] mb-4">Strategy Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {strategies.map((s, i) => (
            <Card key={s.name} className="cursor-pointer hover:border-white/10 transition-all row-enter opacity-70" style={{ animationDelay: `${i * 60}ms` }}>
              <CardContent className="space-y-3 pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[#fafafa] text-sm">{s.name}</h3>
                  <Badge variant={
                    s.complexity === "Beginner" ? "high" :
                    s.complexity === "Intermediate" ? "medium" : "low"
                  } className="text-[10px]">
                    {s.complexity}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[#71717a]">Legs</span>
                    <p className="text-[#a1a1aa] font-mono">{s.legs}</p>
                  </div>
                  <div>
                    <span className="text-[#71717a]">Sentiment</span>
                    <p className="text-[#a1a1aa]">{s.sentiment}</p>
                  </div>
                  <div>
                    <span className="text-[#71717a]">Risk</span>
                    <p className="text-[#a1a1aa]">{s.risk}</p>
                  </div>
                  <div>
                    <span className="text-[#71717a]">Reward</span>
                    <p className="text-[#a1a1aa]">{s.reward}</p>
                  </div>
                </div>

                <Button variant="ghost" className="w-full text-xs text-[#71717a]" disabled>
                  Coming Soon <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
