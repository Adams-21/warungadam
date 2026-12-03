import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui";

export const stickySecondaryButtonClass =
  "h-9 rounded-full border-slate-200/90 bg-slate-50/90 px-3.5 text-slate-700 shadow-xs hover:border-[#1d63dc]/30 hover:bg-[#eff6ff] hover:text-[#1d63dc]";

export const stickyPrimaryButtonClass =
  "h-9 rounded-full bg-[#1d63dc] px-4 text-white shadow-xs hover:bg-[#1956c2]";

export function StickyActionHeader({
  backHref,
  backLabel = "Kembali",
  title,
  badges,
  actions,
  ariaLabel = "Header aksi halaman",
}: {
  backHref: string;
  backLabel?: string;
  title: string;
  badges?: ReactNode;
  actions?: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <header
      aria-label={ariaLabel}
      className="sticky top-16 z-20 -mx-3 -mt-4 mb-4 border-b border-slate-200/80 bg-white/80 px-3 py-3 backdrop-blur-md print:hidden sm:-mx-6 sm:-mt-6 sm:mb-6 sm:px-6 lg:-mx-8 lg:px-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
          <Button
            render={<Link href={backHref} />}
            variant="outline"
            size="sm"
            className="h-9 shrink-0 rounded-full border-slate-200/90 bg-white/90 px-3 text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="size-4" />
            <span>{backLabel}</span>
          </Button>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              {title}
            </h1>
            {badges ? (
              <div className="flex flex-wrap items-center gap-1.5">{badges}</div>
            ) : null}
          </div>
        </div>

        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
}
