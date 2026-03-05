"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star } from "lucide-react";

export default function PricingPage() {
  const tiers = [
    {
      name: "Free",
      price: "₹0",
      period: "forever",
      popular: false,
      features: [
        "50 tokens/day",
        "3 scanners (Gainers, Losers, High Volume)",
        "Dashboard with market overview",
        "Watchlist (10 stocks)",
        "1 course (Price Action)",
        "Basic margin calculator",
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
        "Full dashboard + market mood",
        "Watchlist (50 stocks)",
        "All courses",
        "AI Market Mood Engine",
        "Strategy Builder",
        "OI Heatmap",
        "Email support",
      ],
    },
    {
      name: "Premium",
      price: "₹999",
      period: "/month",
      popular: false,
      features: [
        "2000 tokens/day",
        "Everything in Pro",
        "Unlimited watchlist",
        "AI Strategy Recommender",
        "AI Scanner Intelligence",
        "WhatsApp/Telegram Alerts",
        "API Access",
        "Priority support",
      ],
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Simple, <span className="gradient-text">Fair</span> Pricing
          </h1>
          <p className="text-lg text-[#a1a1aa] max-w-xl mx-auto">
            Start free. Upgrade when you need more power. Cancel anytime.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {tiers.map((tier) => (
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
                  {tier.name === "Free" ? "Get Started Free" : "Subscribe Now"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          ))}
        </div>

        {/* Token top-up */}
        <div className="glass-card p-8 text-center max-w-lg mx-auto">
          <h3 className="text-lg font-semibold text-[#fafafa] mb-2">
            Need More Tokens?
          </h3>
          <p className="text-sm text-[#a1a1aa] mb-4">
            Buy token top-ups anytime. They never expire.
          </p>
          <div className="font-mono text-3xl font-bold gradient-text mb-4">
            ₹99 = 200 tokens
          </div>
          <Button variant="secondary">Buy Top-Up</Button>
        </div>
      </div>
    </div>
  );
}
