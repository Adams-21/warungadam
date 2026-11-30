import type { KpiTrend } from "@/app/(protected)/dashboard/dashboard-trend";
import { cn } from "cn";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export function TrendBadge({
  trend,
  className,
}: {
  trend: KpiTrend;
  className?: string;
}) {
  const Icon =
    trend.direction === "up"
      ? ArrowUpRight
      : trend.direction === "down"
        ? ArrowDownRight
        : Minus;

  return (
    <span
      title="Dibanding periode sebelumnya"
      aria-label={`${trend.label} dibanding periode sebelumnya`}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold tabular-nums shadow-2xs",
        trend.direction === "up" &&
          "border-emerald-200/80 bg-emerald-50 text-emerald-700",
        trend.direction === "down" &&
          "border-red-200/80 bg-red-50 text-red-700",
        trend.direction === "neutral" &&
          "border-slate-200/80 bg-slate-100 text-slate-500",
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "h-3.5 w-3.5",
          trend.direction !== "neutral" && "stroke-[2.5]",
        )}
      />
      {trend.label}
    </span>
  );
}
