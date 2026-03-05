"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  ScanSearch,
  Calculator,
  GraduationCap,
  Brain,
  BarChart3,
  Shield,
  Zap,
  TrendingUp,
  Star,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="relative">
      {/* ── Navbar ─────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-white/6 bg-[rgba(9,9,11,0.8)] backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-full px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-white font-bold text-sm">
              ₹
            </div>
            <span className="text-lg font-bold">
              Money <span className="gradient-text">Saarthi</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">Features</a>
            <a href="#pricing" className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">Pricing</a>
            <a href="#courses" className="text-sm text-[#a1a1aa] hover:text-[#fafafa] transition-colors">Learn</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/login">
              <Button size="sm">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ───────────────────────────── */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-32 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-r from-[#6366f1]/20 via-[#8b5cf6]/10 to-[#a855f7]/20 rounded-full blur-[120px]" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#6366f1]/50 to-transparent" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center px-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full border border-white/10 bg-white/5 text-sm text-[#a1a1aa]">
            <Zap className="w-4 h-4 text-[#f59e0b]" />
            <span>Built for Indian F&O Traders</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            Your Intelligent{" "}
            <span className="gradient-text">F&O Trading</span>
            {" "}Companion
          </h1>

          <p className="text-lg md:text-xl text-[#a1a1aa] max-w-2xl mx-auto mb-10 leading-relaxed">
            Real-time scanners, margin calculator, options tools, and AI-powered
            insights — everything you need to trade Nifty & BankNifty options
            smarter. Starting at ₹0.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="text-base px-8">
                Start Trading Smarter
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="secondary" size="lg" className="text-base px-8">
                Explore Demo
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 md:gap-16 mt-16">
            {[
              { value: "200+", label: "F&O Stocks" },
              { value: "5", label: "Live Scanners" },
              { value: "₹0", label: "To Start" },
              { value: "<1s", label: "Data Refresh" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-mono text-2xl md:text-3xl font-bold gradient-text">
                  {stat.value}
                </div>
                <div className="text-xs text-[#71717a] mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────── */}
      <section id="features" className="py-24 relative">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need.{" "}
              <span className="gradient-text">Nothing You Don't.</span>
            </h2>
            <p className="text-[#a1a1aa] max-w-xl mx-auto">
              Built specifically for Indian retail F&O traders. No bloat, no
              complexity — just the tools that matter.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ScanSearch,
                title: "Live Scanners",
                desc: "5 real-time scanners — gainers, losers, high volume, swing signals, and sector rotation. Auto-refreshes every 30 seconds.",
              },
              {
                icon: Calculator,
                title: "Margin Calculator",
                desc: "Instant SPAN + exposure margin for futures and options. Supports all 200+ F&O stocks with accurate lot sizes.",
              },
              {
                icon: GraduationCap,
                title: "Trading Courses",
                desc: "Price Action, Options Strategies, Smart Money Concepts — structured courses with real Nifty/BankNifty examples.",
              },
              {
                icon: Brain,
                title: "AI Market Mood",
                desc: "Combines PCR, VIX, FII flow, and breadth data into a single Bullish/Neutral/Bearish score. Powered by AI.",
              },
              {
                icon: BarChart3,
                title: "OI Heatmap",
                desc: "Visualize option chain open interest to find support/resistance levels and max pain. See where the money is.",
              },
              {
                icon: Shield,
                title: "Risk-First",
                desc: "Every tool is designed with risk management in mind. Position sizing, max loss calculations, and breakeven analysis.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="glass-card p-6 group"
              >
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center mb-4 group-hover:border-[#6366f1]/30 transition-colors">
                  <feature.icon className="w-6 h-6 text-[#6366f1]" />
                </div>
                <h3 className="text-lg font-semibold text-[#fafafa] mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[#a1a1aa] leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ────────────────────────── */}
      <section id="pricing" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#6366f1]/5 to-transparent" />
        <div className="relative max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Simple, <span className="gradient-text">Fair</span> Pricing
            </h2>
            <p className="text-[#a1a1aa]">
              Start free. Upgrade when you're ready. No hidden fees.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Free",
                price: "₹0",
                period: "forever",
                popular: false,
                features: [
                  "50 tokens/day",
                  "3 scanners",
                  "Dashboard",
                  "Watchlist (10 stocks)",
                  "1 course (Price Action)",
                ],
              },
              {
                name: "Pro",
                price: "₹499",
                period: "/month",
                popular: true,
                features: [
                  "500 tokens/day",
                  "All 5 scanners",
                  "Dashboard",
                  "Watchlist (50 stocks)",
                  "All courses",
                  "AI Market Mood",
                  "Strategy Builder",
                  "OI Heatmap",
                ],
              },
              {
                name: "Premium",
                price: "₹999",
                period: "/month",
                popular: false,
                features: [
                  "2000 tokens/day",
                  "All 5 scanners",
                  "Unlimited watchlist",
                  "All courses",
                  "AI Strategy Recommender",
                  "AI Scanner Intelligence",
                  "WhatsApp Alerts",
                  "API Access",
                ],
              },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`glass-card p-8 relative ${
                  tier.popular
                    ? "border-[#6366f1]/30 ring-1 ring-[#6366f1]/20"
                    : ""
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full gradient-bg text-xs font-semibold text-white">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-[#fafafa] mb-2">
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-4xl font-bold gradient-text">
                      {tier.price}
                    </span>
                    <span className="text-sm text-[#71717a]">{tier.period}</span>
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-center gap-2 text-sm text-[#a1a1aa]"
                    >
                      <Star className="w-4 h-4 text-[#6366f1] shrink-0" />
                      {feat}
                    </li>
                  ))}
                </ul>
                <Link href="/login">
                  <Button
                    variant={tier.popular ? "default" : "secondary"}
                    className="w-full"
                  >
                    {tier.name === "Free" ? "Get Started" : "Subscribe"}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Footer ─────────────────────── */}
      <section className="py-24 relative">
        <div className="max-w-3xl mx-auto text-center px-6">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Trade <span className="gradient-text">Smarter?</span>
          </h2>
          <p className="text-[#a1a1aa] mb-8">
            Join thousands of Indian F&O traders using Money Saarthi.
            Free to start, powerful enough for pros.
          </p>
          <Link href="/login">
            <Button size="lg" className="text-base px-10">
              Start Free Today <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Footer ─────────────────────────── */}
      <footer className="border-t border-white/6 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded gradient-bg flex items-center justify-center text-white text-xs font-bold">
              ₹
            </div>
            <span className="text-sm text-[#71717a]">
              Money Saarthi © 2026. All rights reserved.
            </span>
          </div>
          <p className="text-xs text-[#71717a] max-w-lg text-center md:text-right">
            Disclaimer: Money Saarthi provides analysis tools only, not financial
            advice. Always do your own research before trading. F&O trading
            involves substantial risk of loss.
          </p>
        </div>
      </footer>
    </div>
  );
}
