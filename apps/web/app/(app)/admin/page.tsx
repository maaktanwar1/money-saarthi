"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Users, Database, Activity, RefreshCw, Server } from "lucide-react";

const mockStats = {
  total_users: 1247,
  active_today: 89,
  total_scans: 45230,
  api_calls_today: 12840,
  cache_hit_rate: 87.3,
  avg_response_ms: 142,
};

const mockUsers = [
  { email: "trader1@gmail.com", tier: "pro", tokens: 342, last_active: "2 min ago" },
  { email: "options.guru@gmail.com", tier: "premium", tokens: 1856, last_active: "5 min ago" },
  { email: "newbie@gmail.com", tier: "free", tokens: 12, last_active: "1 hr ago" },
  { email: "swing.master@gmail.com", tier: "pro", tokens: 498, last_active: "3 hrs ago" },
  { email: "fno.expert@gmail.com", tier: "premium", tokens: 1200, last_active: "1 day ago" },
];

export default function AdminPage() {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#fafafa] flex items-center gap-3">
            <Shield className="w-7 h-7 text-[#6366f1]" />
            Admin Panel
          </h1>
          <p className="text-sm text-[#a1a1aa] mt-1">System overview & user management</p>
        </div>
        <Button variant="secondary" onClick={handleRefresh}>
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Total Users", value: mockStats.total_users.toLocaleString(), icon: Users, color: "#6366f1" },
          { label: "Active Today", value: mockStats.active_today, icon: Activity, color: "#22c55e" },
          { label: "Total Scans", value: `${(mockStats.total_scans / 1000).toFixed(1)}K`, icon: Database, color: "#f59e0b" },
          { label: "API Calls Today", value: `${(mockStats.api_calls_today / 1000).toFixed(1)}K`, icon: Server, color: "#8b5cf6" },
          { label: "Cache Hit Rate", value: `${mockStats.cache_hit_rate}%`, icon: RefreshCw, color: "#22c55e" },
          { label: "Avg Response", value: `${mockStats.avg_response_ms}ms`, icon: Activity, color: "#f59e0b" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                <span className="text-xs text-[#71717a]">{stat.label}</span>
              </div>
              <div className="text-2xl font-bold font-mono text-[#fafafa]">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users Table */}
      <Card className="!p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/6 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#fafafa]">Recent Users</h3>
          <span className="text-xs text-[#71717a]">{mockUsers.length} users</span>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/6">
              <th className="text-left text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-2">Email</th>
              <th className="text-center text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-2">Tier</th>
              <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-2">Tokens</th>
              <th className="text-right text-xs font-medium text-[#71717a] uppercase tracking-wider px-4 py-2 hidden sm:table-cell">Last Active</th>
            </tr>
          </thead>
          <tbody>
            {mockUsers.map((user) => (
              <tr key={user.email} className="border-b border-white/3 hover:bg-white/3 transition-colors">
                <td className="px-4 py-3 text-sm text-[#fafafa]">{user.email}</td>
                <td className="px-4 py-3 text-center">
                  <Badge variant={
                    user.tier === "premium" ? "profit" :
                    user.tier === "pro" ? "default" : "low"
                  } className="text-[10px] uppercase">
                    {user.tier}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right font-mono text-sm text-[#a1a1aa]">{user.tokens}</td>
                <td className="px-4 py-3 text-right text-xs text-[#71717a] hidden sm:table-cell">{user.last_active}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
