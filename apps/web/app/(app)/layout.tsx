import { TopBar } from "@/components/layout/top-bar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { MarketStrip } from "@/components/layout/market-strip";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#09090b]">
      <TopBar />
      <MarketStrip />
      <AppSidebar />
      <main className="pt-[104px] pb-20 md:pb-8 md:pl-16 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 page-enter">
          {children}
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
