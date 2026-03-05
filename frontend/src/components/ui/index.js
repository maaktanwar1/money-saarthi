/**
 * UI Component Library v9 — Pure Tailwind (zero MUI)
 * Premium glassmorphism components for Money Saarthi v9.
 * Refined spacing, smoother transitions, elevated aesthetics.
 */
import { forwardRef, useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

// ═══════════════════════════════════════════════════════════════════════════════
// BUTTON — Refined with better hover states and micro-interactions
// ═══════════════════════════════════════════════════════════════════════════════
const buttonVariants = {
  default:
    'bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm shadow-indigo-500/20 hover:shadow-md hover:shadow-indigo-500/30',
  secondary:
    'bg-zinc-800/80 text-zinc-100 hover:bg-zinc-700/80 border border-white/[0.06] hover:border-white/[0.1]',
  outline:
    'border border-white/[0.08] bg-transparent text-zinc-300 hover:bg-white/[0.04] hover:border-white/[0.12] hover:text-white',
  ghost:
    'bg-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100',
  destructive:
    'bg-red-600/90 text-white hover:bg-red-500 shadow-sm shadow-red-500/20',
  gradient:
    'bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 text-white shadow-lg shadow-violet-500/25 hover:shadow-xl hover:shadow-violet-500/35 hover:brightness-110 active:scale-[0.98]',
  success:
    'bg-emerald-600/90 text-white hover:bg-emerald-500 shadow-sm shadow-emerald-500/20',
};

const buttonSizes = {
  xs: 'h-7 px-2.5 text-[11px] rounded-lg',
  sm: 'h-8 px-3 text-xs rounded-lg',
  default: 'h-9 px-4 text-sm rounded-xl',
  lg: 'h-11 px-6 text-base rounded-xl',
  icon: 'h-9 w-9 p-0 rounded-xl',
};

export const Button = forwardRef(
  ({ className, variant = 'default', size = 'default', children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 whitespace-nowrap select-none',
        buttonVariants[variant] || buttonVariants.default,
        buttonSizes[size] || buttonSizes.default,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);
Button.displayName = 'Button';

// ═══════════════════════════════════════════════════════════════════════════════
// CARD — Enhanced glass with subtle depth layers
// ═══════════════════════════════════════════════════════════════════════════════
export const Card = forwardRef(({ className, variant = 'default', hover = false, children, style, onClick, ...props }, ref) => {
  const variantClass = {
    gradient: 'bg-gradient-to-br from-zinc-900/90 via-zinc-900/70 to-zinc-900/50',
    solid: 'bg-zinc-900/90',
    default: 'glass-card',
    elevated: 'glass-card shadow-elevated',
  }[variant] || 'glass-card';

  return (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-white/[0.05] text-card-foreground transition-all duration-300',
        variantClass,
        hover && 'hover:border-white/[0.1] hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5',
        onClick && 'cursor-pointer',
        className,
      )}
      style={style}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
});
Card.displayName = 'Card';

export const CardHeader = forwardRef(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col gap-1.5 p-5', className)} {...props}>
    {children}
  </div>
));
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef(({ className, children, ...props }, ref) => (
  <h3 ref={ref} className={cn('text-sm font-semibold leading-tight text-foreground tracking-tight', className)} {...props}>
    {children}
  </h3>
));
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef(({ className, children, ...props }, ref) => (
  <p ref={ref} className={cn('text-xs text-zinc-500', className)} {...props}>
    {children}
  </p>
));
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn('px-5 pb-5', className)} {...props}>
    {children}
  </div>
));
CardContent.displayName = 'CardContent';

// ═══════════════════════════════════════════════════════════════════════════════
// BADGE — Pill-shaped with subtle glow
// ═══════════════════════════════════════════════════════════════════════════════
const badgeVariants = {
  default: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
  secondary: 'bg-zinc-700/40 text-zinc-400 border-zinc-600/30',
  success: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/20',
  destructive: 'bg-red-500/12 text-red-400 border-red-500/20',
  warning: 'bg-amber-500/12 text-amber-400 border-amber-500/20',
  outline: 'bg-transparent text-zinc-400 border-white/[0.08]',
  cyan: 'bg-cyan-500/12 text-cyan-400 border-cyan-500/20',
  purple: 'bg-violet-500/12 text-violet-400 border-violet-500/20',
};

export const Badge = ({ className, variant = 'default', children, ...props }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full border px-2 py-0.5 text-[0.65rem] font-bold leading-tight tracking-wide transition-colors',
      badgeVariants[variant] || badgeVariants.default,
      className,
    )}
    {...props}
  >
    {children}
  </span>
);

// ═══════════════════════════════════════════════════════════════════════════════
// INPUT — Clean with refined focus ring
// ═══════════════════════════════════════════════════════════════════════════════
export const Input = forwardRef(
  ({ className, type = 'text', onChange, value, placeholder, label, error, ...props }, ref) => (
    <div className="w-full">
      {label && <label className="mb-2 block text-xs font-semibold text-zinc-400 tracking-wide">{label}</label>}
      <input
        ref={ref}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(
          'flex h-10 w-full rounded-xl border bg-zinc-900/60 px-3.5 text-sm text-foreground placeholder:text-zinc-600 transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40',
          'disabled:cursor-not-allowed disabled:opacity-40',
          error ? 'border-red-500/40 focus:ring-red-500/30' : 'border-white/[0.06] hover:border-white/[0.1]',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-400 font-medium">{error}</p>}
    </div>
  ),
);
Input.displayName = 'Input';

// ═══════════════════════════════════════════════════════════════════════════════
// SELECT — Native select with consistent styling
// ═══════════════════════════════════════════════════════════════════════════════
export const Select = forwardRef(({ className, children, value, onChange, ...props }, ref) => (
  <select
    ref={ref}
    value={value ?? ''}
    onChange={onChange}
    className={cn(
      'flex h-10 w-full appearance-none rounded-xl border border-white/[0.06] bg-zinc-900/60 px-3.5 pr-8 text-sm text-foreground transition-all duration-200',
      'focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40',
      'hover:border-white/[0.1]',
      'disabled:cursor-not-allowed disabled:opacity-40',
      'bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%2712%27%20height%3D%2712%27%20viewBox%3D%270%200%2024%2024%27%20fill%3D%27none%27%20stroke%3D%27%2371717a%27%20stroke-width%3D%272%27%3E%3Cpath%20d%3D%27M6%209l6%206%206-6%27%2F%3E%3C%2Fsvg%3E")] bg-[length:12px] bg-[right_0.75rem_center] bg-no-repeat',
      className,
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

export const MenuItem = forwardRef(({ children, value, ...props }, ref) => (
  <option ref={ref} value={value} {...props}>
    {children}
  </option>
));
MenuItem.displayName = 'MenuItem';

// ═══════════════════════════════════════════════════════════════════════════════
// TABS — Rounded pill tabs with smooth active indicator
// ═══════════════════════════════════════════════════════════════════════════════
export const Tabs = ({ tabs, activeTab, onChange, className }) => (
  <div
    className={cn(
      'flex items-center gap-1 overflow-x-auto rounded-2xl bg-zinc-900/50 border border-white/[0.04] p-1 scrollbar-thin',
      className,
    )}
    role="tablist"
  >
    {tabs.map((tab) => {
      const isActive = tab.id === activeTab;
      const Icon = tab.icon;
      return (
        <button
          key={tab.id}
          role="tab"
          aria-selected={isActive}
          onClick={() => onChange(tab.id)}
          className={cn(
            'flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200',
            isActive
              ? 'bg-white/[0.08] text-foreground shadow-sm'
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.03]',
          )}
        >
          {Icon && <Icon className="h-3.5 w-3.5" />}
          {tab.label}
        </button>
      );
    })}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// STAT DISPLAY — Clean stat card with optional sparkline area
// ═══════════════════════════════════════════════════════════════════════════════
export const StatDisplay = ({ label, value, change, changePercent, icon: Icon, className }) => {
  const isPositive = change >= 0;
  return (
    <div className={cn('glass-card rounded-2xl p-4 group hover:border-white/[0.1] transition-all duration-300', className)}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-zinc-500">
          {label}
        </span>
        {Icon && (
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.03] group-hover:bg-white/[0.06] transition-colors">
            <Icon className="h-3.5 w-3.5 text-zinc-500" />
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-xl font-bold font-mono text-foreground tracking-tight">{value}</span>
        {change !== undefined && (
          <span
            className={cn(
              'text-xs font-semibold font-mono px-1.5 py-0.5 rounded-md',
              isPositive ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10',
            )}
          >
            {isPositive ? '+' : ''}
            {change} ({changePercent}%)
          </span>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// SPINNER → skeleton shimmer (per design rules: never use spinners)
// ═══════════════════════════════════════════════════════════════════════════════
const spinnerSizeMap = { sm: 'h-4 w-4', default: 'h-8 w-8', lg: 'h-12 w-12' };

export const Spinner = ({ size = 'default', className }) => (
  <div className={cn('inline-flex', className)}>
    <div
      className={cn(
        'rounded-full border-2 border-white/[0.06] border-t-indigo-500 animate-spin',
        spinnerSizeMap[size] || spinnerSizeMap.default,
      )}
    />
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// SKELETON — Enhanced shimmer
// ═══════════════════════════════════════════════════════════════════════════════
export const Skeleton = ({ className, width, height, variant = 'rectangular', ...props }) => {
  const radiusClass =
    variant === 'circular' ? 'rounded-full' : variant === 'text' ? 'rounded-lg' : 'rounded-2xl';

  return (
    <div
      className={cn('skeleton-shimmer', radiusClass, className)}
      style={{ width, height }}
      {...props}
    />
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// EMPTY STATE — Centered with gradient icon bg
// ═══════════════════════════════════════════════════════════════════════════════
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    {Icon && (
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 border border-indigo-500/10">
        <Icon className="h-7 w-7 text-indigo-400" />
      </div>
    )}
    <h3 className="mb-1.5 text-lg font-bold text-foreground tracking-tight">{title}</h3>
    <p className="mb-5 max-w-sm text-sm text-zinc-500 leading-relaxed">{description}</p>
    {action}
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// PRICE CHANGE — Inline price delta display
// ═══════════════════════════════════════════════════════════════════════════════
const priceSize = { sm: 'text-xs', default: 'text-[0.8125rem]', lg: 'text-sm' };

export const PriceChange = ({ value, percentage, showIcon = true, size = 'default' }) => {
  const isPositive = value >= 0;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-semibold font-mono',
        priceSize[size] || priceSize.default,
        isPositive ? 'text-emerald-400' : 'text-red-400',
      )}
    >
      {showIcon && (
        <span className="text-[0.625rem]">{isPositive ? '▲' : '▼'}</span>
      )}
      {isPositive ? '+' : ''}
      {value?.toFixed(2)} ({percentage?.toFixed(2)}%)
    </span>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ACCURACY BADGE
// ═══════════════════════════════════════════════════════════════════════════════
export const AccuracyBadge = ({ accuracy, trades, className }) => {
  const variant = accuracy >= 70 ? 'success' : accuracy >= 50 ? 'warning' : 'destructive';
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Badge variant={variant}>{accuracy}% Accuracy</Badge>
      <span className="text-xs text-zinc-500">({trades} trades)</span>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// DIVIDER — Subtle separator
// ═══════════════════════════════════════════════════════════════════════════════
export const Divider = ({ className, label }) => (
  <div className={cn('flex items-center gap-3', className)}>
    <div className="flex-1 h-px bg-white/[0.04]" />
    {label && <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-600">{label}</span>}
    <div className="flex-1 h-px bg-white/[0.04]" />
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// TOOLTIP — Lightweight hover tooltip
// ═══════════════════════════════════════════════════════════════════════════════
export const Tooltip = ({ children, content, className }) => (
  <div className={cn('group relative inline-flex', className)}>
    {children}
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
      <div className="rounded-lg bg-zinc-800 border border-white/[0.08] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 shadow-xl whitespace-nowrap">
        {content}
      </div>
    </div>
  </div>
);

export default {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Input,
  Select,
  MenuItem,
  Tabs,
  StatDisplay,
  Spinner,
  Skeleton,
  EmptyState,
  PriceChange,
  AccuracyBadge,
  Divider,
  Tooltip,
};
