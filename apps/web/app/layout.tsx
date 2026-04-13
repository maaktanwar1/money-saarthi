import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Money Saarthi — F&O Trading Companion",
  description:
    "धन सारथी — Your intelligent companion for Indian F&O trading. Scanners, tools, education, and AI-powered insights.",
  keywords: [
    "F&O trading",
    "Nifty options",
    "BankNifty",
    "Indian stock market",
    "options trading",
    "swing trading",
    "money saarthi",
  ],
  openGraph: {
    title: "Money Saarthi — F&O Trading Companion",
    description: "Scanners, tools, education & AI for Indian F&O traders.",
    url: "https://moneysaarthi.in",
    siteName: "Money Saarthi",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#09090b] font-sans antialiased">
        <QueryProvider>
          {children}
        </QueryProvider>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#18181b",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "#fafafa",
            },
          }}
        />
      </body>

    </html>
  );
}
