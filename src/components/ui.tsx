import type { ActionState } from "@/lib/action-state";
import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "./ui/alert";
import { Badge } from "./ui/badge";
import { Button, buttonVariants } from "./ui/button";
import {
  resolveStatusTone,
  statusToneClasses,
  type StatusTone,
} from "./status-tones";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

export { DateRangeFields } from "./date-range-fields";

export const inputClass =
  "mt-1 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:border-ring/30 focus-visible:ring-2 focus-visible:ring-ring/15 tabular-nums";

export const primaryButtonClass = cn(
  buttonVariants({ variant: "default" }),
  "h-10 rounded-full bg-[#1d63dc] px-5 text-white shadow-xs hover:bg-[#1956c2]",
);

export const quickActionButtonClass = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "h-9 rounded-full border-[#1d63dc]/35 bg-[#eff6ff] px-3.5 font-medium text-[#1d63dc] shadow-xs hover:border-[#1d63dc]/60 hover:bg-[#dbeafe] hover:text-[#1956c2]",
);

export const secondaryButtonClass = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "h-9 rounded-full border-slate-200/90 bg-white/90 px-3.5 text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900",
);

export { resolveStatusTone } from "./status-tones";
export type { StatusTone } from "./status-tones";

export function StatusBadge({
  status,
  children,
  tone,
}: {
  status: string;
  children?: ReactNode;
  tone?: StatusTone;
}) {
  return (
    <Badge
      variant="outline"
      className={statusToneClasses[tone ?? resolveStatusTone(status)]}
    >
      {children ?? status}
    </Badge>
  );
}

export function StatCard({
  label,
  value,
  note,
  tone = "default",
  trend,
}: {
  label: string;
  value: string;
  note?: string;
  tone?: "default" | StatusTone;
  trend?: ReactNode;
}) {
  const valueTone = "text-foreground";

  return (
    <Card data-tone={tone} className="card-saas">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-sm font-medium tracking-tight text-muted-foreground">
          {label}
        </CardTitle>
        {trend ? <div className="shrink-0">{trend}</div> : null}
      </CardHeader>
      <CardContent>
        <p
          data-slot="stat-value"
          className={`mt-1 text-xl font-semibold tracking-tight tabular-nums ${valueTone}`}
        >
          {value}
        </p>
        {note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
  compact = false,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <Card
      className={`border-dashed border-border bg-muted/40 text-center shadow-none ${
        compact ? "gap-2 py-4" : "gap-2 py-8"
      }`}
    >
      <CardContent>
        <p className="text-sm font-medium tracking-tight text-foreground">{title}</p>
        {description ? (
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
        {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
      </CardContent>
    </Card>
  );
}

export function PageHeading({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{description}</p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
      ) : null}
    </div>
  );
}

export function Panel({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("border-border bg-card shadow-xs", className)}>
      <CardHeader>
        <CardTitle className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription className="text-sm text-muted-foreground">
            {description}
          </CardDescription>
        ) : null}
      </CardHeader>
      <CardContent className="mt-4">{children}</CardContent>
    </Card>
  );
}

export function ActionMessage({ state }: { state: ActionState }) {
  if (state.error) {
    return (
      <Alert variant="destructive" className="mt-3 border-destructive-border bg-destructive-surface text-destructive">
        <AlertTitle className="text-sm font-medium">Gagal</AlertTitle>
        <AlertDescription className="text-destructive">{state.error}</AlertDescription>
      </Alert>
    );
  }

  if (state.success) {
    return (
      <Alert className="mt-3 border-primary bg-primary text-primary-foreground">
        <AlertTitle className="text-sm font-medium">Berhasil</AlertTitle>
        <AlertDescription className="text-primary-foreground">{state.success}</AlertDescription>
      </Alert>
    );
  }

  return null;
}

export function SubmitButton({
  pending,
  disabled = false,
  children,
  className,
  variant = "default",
  size = "default",
}: {
  pending: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
}) {
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      className={className}
      disabled={pending || disabled}
    >
      {pending ? "Menyimpan..." : children}
    </Button>
  );
}

export {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
};
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
export { Input } from "./ui/input";
export { Label } from "./ui/label";
export { Separator } from "./ui/separator";
export {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
export {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
export { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
