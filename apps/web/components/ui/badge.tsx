import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-semibold font-mono transition-colors",
  {
    variants: {
      variant: {
        default: "bg-white/10 text-[#fafafa]",
        profit: "bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/20",
        loss: "bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/20",
        warning: "bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/20",
        info: "bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]/20",
        buy: "bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30 font-bold",
        sell: "bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/30 font-bold",
        high: "bg-[#22c55e]/10 text-[#22c55e]",
        medium: "bg-[#f59e0b]/10 text-[#f59e0b]",
        low: "bg-[#71717a]/10 text-[#71717a]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
