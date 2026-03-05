// Skeleton loading components - pure Tailwind CSS shimmer placeholders
// Uses the `skeleton-shimmer` animation defined in index.css

/* --- base shimmer bar --- */
export const Skeleton = ({ className = '', width, height, variant = 'rectangular', ...props }) => {
  const radiusClass =
    variant === 'circular' ? 'rounded-full' : variant === 'text' ? 'rounded' : 'rounded-lg';

  return (
    <div
      className={`skeleton-shimmer ${radiusClass} ${className}`}
      style={{ width, height }}
      {...props}
    />
  );
};

/* --- text lines --- */
export const SkeletonText = ({ lines = 3, className = '' }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    {[...Array(lines)].map((_, i) => (
      <div
        key={i}
        className="skeleton-shimmer rounded"
        style={{ width: i === lines - 1 ? '75%' : '100%', height: 20 }}
      />
    ))}
  </div>
);

/* --- stat card --- */
export const SkeletonCard = ({ className = '' }) => (
  <div className={`glass-card rounded-xl p-2.5 ${className}`}>
    <div className="flex flex-col gap-1.5">
      <div className="skeleton-shimmer rounded" style={{ width: '33%', height: 20 }} />
      <div className="skeleton-shimmer rounded" style={{ width: '66%', height: 32 }} />
      <div className="skeleton-shimmer rounded" style={{ width: '50%', height: 16 }} />
    </div>
  </div>
);

/* --- table rows --- */
export const SkeletonTable = ({ rows = 5, cols = 4, className = '' }) => (
  <div className={`glass-card rounded-xl overflow-hidden ${className}`}>
    <div className="flex gap-2 p-2 border-b border-white/[0.06]">
      {[...Array(cols)].map((_, c) => (
        <div key={c} className="skeleton-shimmer rounded flex-1" style={{ height: 20 }} />
      ))}
    </div>
    {[...Array(rows)].map((_, r) => (
      <div key={r} className="flex gap-2 p-2 border-b border-white/[0.06]">
        {[...Array(cols)].map((_, c) => (
          <div key={c} className="skeleton-shimmer rounded flex-1" style={{ height: 20 }} />
        ))}
      </div>
    ))}
  </div>
);

/* --- chart area --- */
export const SkeletonChart = ({ className = '' }) => (
  <div className={`glass-card rounded-xl p-2.5 ${className}`}>
    <div className="skeleton-shimmer rounded mb-2" style={{ width: '25%', height: 20 }} />
    <div className="skeleton-shimmer rounded-lg" style={{ width: '100%', height: 192 }} />
  </div>
);

/* --- page-level skeleton: grid of cards --- */
export const SkeletonPage = ({ cards = 6, cols = 3 }) => {
  // Responsive grid classes based on column count
  const gridCols =
    cols >= 4
      ? `grid-cols-2 md:grid-cols-${Math.min(cols, 3)} lg:grid-cols-${cols}`
      : `grid-cols-1 md:grid-cols-${Math.min(cols, 2)} lg:grid-cols-${cols}`;

  return (
    <div className={`grid gap-2 ${gridCols}`}>
      {[...Array(cards)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};

/* --- Dashboard-specific skeleton --- */
export const DashboardSkeleton = () => (
  <div className="flex flex-col gap-3">
    <SkeletonPage cards={6} cols={6} />
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-2">
      <SkeletonChart />
      <SkeletonTable rows={4} cols={2} />
    </div>
    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1">
      {[...Array(11)].map((_, i) => (
        <div key={i} className="skeleton-shimmer rounded-lg" style={{ height: 64 }} />
      ))}
    </div>
  </div>
);

/* --- Options chain skeleton --- */
export const OptionsChainSkeleton = () => (
  <div className="flex flex-col gap-2">
    <div className="flex gap-1.5">
      <div className="skeleton-shimmer rounded-md" style={{ width: 160, height: 40 }} />
      <div className="skeleton-shimmer rounded-md" style={{ width: 128, height: 40 }} />
      <div className="skeleton-shimmer rounded-md" style={{ width: 96, height: 40 }} />
    </div>
    <SkeletonTable rows={10} cols={7} />
  </div>
);

/* --- Signals / Scanner skeleton --- */
export const SignalsSkeleton = () => (
  <div className="flex flex-col gap-2">
    <div className="flex gap-1">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="skeleton-shimmer rounded-md" style={{ width: 96, height: 36 }} />
      ))}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="glass-card rounded-xl p-2.5">
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <div className="skeleton-shimmer rounded" style={{ width: 96, height: 22 }} />
              <div className="skeleton-shimmer rounded" style={{ width: 64, height: 22 }} />
            </div>
            <div className="skeleton-shimmer rounded" style={{ width: 128, height: 28 }} />
            <SkeletonText lines={2} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

/* --- Market hub section skeleton --- */
export const MarketSkeleton = () => (
  <div className="flex flex-col gap-3">
    <SkeletonPage cards={4} cols={4} />
    <SkeletonChart />
    <SkeletonTable rows={6} cols={5} />
  </div>
);

export default Skeleton;
