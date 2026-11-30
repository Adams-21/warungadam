export type TrendDirection = "up" | "down" | "neutral";

export type KpiTrend = {
  direction: TrendDirection;
  label: string;
};

export type DashboardPeriodRange = { from: Date; to: Date };

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function startOfNextDay(date: Date): Date {
  return addDays(date, 1);
}

export function previousPeriod(from: Date, to: Date): DashboardPeriodRange {
  const start = startOfDay(from);
  const end = startOfDay(to);
  const startUtc = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  const durationDays = Math.round((endUtc - startUtc) / DAY_IN_MS) + 1;
  const previousTo = addDays(start, -1);
  return { from: addDays(previousTo, -(durationDays - 1)), to: previousTo };
}

const percentFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatTrendLabel(
  percent: number,
  direction: TrendDirection,
): string {
  if (direction === "neutral") return "0%";
  const sign = direction === "up" ? "+" : "-";
  return `${sign}${percentFormatter.format(Math.abs(percent))}%`;
}

export function calculateKpiTrend(
  current: bigint | number,
  previous: bigint | number,
  options: { negativeIsDown?: boolean } = {},
): KpiTrend {
  const currentValue = typeof current === "bigint" ? Number(current) : current;
  const previousValue =
    typeof previous === "bigint" ? Number(previous) : previous;

  if (!Number.isFinite(currentValue) || !Number.isFinite(previousValue)) {
    return { direction: "neutral", label: "0%" };
  }

  let direction: TrendDirection;
  let percent: number;

  if (previousValue === 0) {
    percent = currentValue === 0 ? 0 : 100;
    direction = currentValue > 0 ? "up" : currentValue < 0 ? "down" : "neutral";
  } else {
    percent = ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
    direction =
      currentValue > previousValue
        ? "up"
        : currentValue < previousValue
          ? "down"
          : "neutral";
  }

  if (options.negativeIsDown && currentValue < 0 && direction !== "down") {
    direction = "down";
  }

  return {
    direction,
    label: formatTrendLabel(percent, direction),
  };
}
