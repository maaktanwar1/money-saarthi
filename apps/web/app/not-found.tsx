import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found | Money Saarthi",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <div className="text-center space-y-4">
        <div className="text-7xl font-bold font-mono gradient-text">404</div>
        <h1 className="text-xl font-semibold text-[#fafafa]">Page not found</h1>
        <p className="text-sm text-[#71717a] max-w-sm">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <a
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366f1] hover:bg-[#4f46e5] text-white text-sm font-medium rounded-lg transition-colors mt-4"
        >
          Go Home
        </a>
      </div>
    </div>
  );
}
