/**
 * PageLayout v9 — Refined page wrapper + Section + PageHeader components.
 * Clean structure with improved spacing and typography.
 */
import { cn } from '../lib/utils';
import { Badge } from './ui';

export const PageLayout = ({ children }) => <>{children}</>;

// ─── Badge color map ────────────────────────────────────────────────────────
const badgeClasses = {
  AI: 'bg-violet-500/15 text-violet-400 border-violet-500/20',
  Pro: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  New: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20',
  Live: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
};

// ─── Accuracy dot color ─────────────────────────────────────────────────────
const accuracyDot = (val) => {
  if (val >= 70) return 'bg-emerald-500';
  if (val >= 50) return 'bg-amber-500';
  return 'bg-red-500';
};

// ─────────────────────────────────────────────────────────────────────────────
// Page Header — Refined with gradient accent and better hierarchy
// ─────────────────────────────────────────────────────────────────────────────
export const PageHeader = ({
  title,
  description,
  icon: Icon,
  badge,
  accuracy,
  trades,
  actions,
  breadcrumbs = [],
}) => (
  <div className="mb-6">
    {/* Breadcrumbs */}
    {breadcrumbs.length > 0 && (
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-zinc-500">
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-zinc-700">/</span>}
            {crumb.link ? (
              <a href={crumb.link} className="hover:text-zinc-300 transition-colors">
                {crumb.label}
              </a>
            ) : (
              <span className="text-zinc-300">{crumb.label}</span>
            )}
          </span>
        ))}
      </nav>
    )}

    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 border border-indigo-500/10">
              <Icon size={18} className="text-indigo-400" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-foreground">{title}</h1>
              {badge && (
                <span
                  className={cn(
                    'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide',
                    badgeClasses[badge] || 'bg-zinc-700/40 text-zinc-400 border-zinc-600/30',
                  )}
                >
                  {badge}
                </span>
              )}
            </div>
            {description && (
              <p className="mt-1 text-sm text-zinc-500">{description}</p>
            )}
          </div>
        </div>

        {/* Accuracy Stats */}
        {(accuracy !== undefined || trades !== undefined) && (
          <div className="mt-3 flex items-center gap-3">
            {accuracy !== undefined && (
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                <span className={cn('h-2 w-2 rounded-full', accuracyDot(accuracy))} />
                <span className="text-xs">
                  <span className="font-bold font-mono">{accuracy}%</span>
                  <span className="ml-1 text-zinc-500">Accuracy</span>
                </span>
              </div>
            )}
            {trades !== undefined && (
              <span className="text-xs text-zinc-500">
                {trades.toLocaleString()} backtested trades
              </span>
            )}
          </div>
        )}
      </div>

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Section — Clean dividers with refined typography
// ─────────────────────────────────────────────────────────────────────────────
export const Section = ({ title, description, children, className, action }) => (
  <section className={cn('mb-6', className)}>
    {(title || action) && (
      <div className="mb-4 flex items-center justify-between">
        <div>
          {title && (
            <h2 className="text-sm font-bold text-foreground tracking-tight">{title}</h2>
          )}
          {description && (
            <p className="mt-0.5 text-xs text-zinc-500 leading-relaxed">{description}</p>
          )}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

export default PageLayout;
