"use client";

import { CompactActionForm } from "@/components/compact-action-form";
import { Button } from "@/components/ui";
import type { ActionState } from "@/lib/action-state";
import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  isActiveNavigation,
  navigationGroups,
  resolveCurrentPageTitle,
} from "./navigation-rules";

export function SidebarNav({
  businessName,
  username,
  role,
  logoutAction,
  children,
}: {
  businessName: string;
  username: string;
  role: string;
  logoutAction: () => Promise<ActionState>;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const pageTitle = resolveCurrentPageTitle(pathname);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const renderNavigation = (onNavigate?: () => void) => (
    <nav
      aria-label="Navigasi utama"
      className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4"
    >
      {navigationGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {group.label}
          </p>
          <div className="mt-2 space-y-1">
            {group.items.map((item) => {
              const active = isActiveNavigation(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-xl border-l-4 px-3 py-2 text-sm leading-snug transition-colors ${
                    active
                      ? "border-[#1D63DC] bg-[#EFF6FF] font-semibold text-[#1D63DC]"
                      : "border-transparent text-[#64748B] hover:bg-[#F4F6F9] hover:text-[#1E293B]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F4F6F9] lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden flex-col border-r border-[#E2E8F0] bg-white print:hidden lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="shrink-0 border-b border-[#E2E8F0] px-5 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            BizManage
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-[#1E293B]">
            {businessName}
          </p>
        </div>
        {renderNavigation()}
        <div className="shrink-0 border-t border-[#E2E8F0] px-5 py-3 text-xs text-[#64748B]">
          <p className="truncate">
            {username} · {role}
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-[#E2E8F0] bg-white/95 px-3 backdrop-blur print:hidden sm:gap-3 sm:px-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpen(true)}
            aria-label="Buka menu navigasi"
            aria-controls="mobile-sidebar"
            aria-expanded={open}
            className="h-10 shrink-0 border-[#E2E8F0] text-[#1E293B] lg:hidden"
          >
            Menu
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#1E293B] sm:text-base">
              {pageTitle}
            </p>
            <p className="truncate text-xs text-[#64748B]">{businessName}</p>
          </div>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <div className="hidden text-right lg:block">
              <p className="text-sm font-medium text-[#1E293B]">{username}</p>
              <p className="text-xs text-[#64748B]">{role}</p>
            </div>
            <Button
              render={<Link href="/change-password" />}
              variant="outline"
              size="sm"
              className="h-10"
            >
              Ganti Password
            </Button>
            <CompactActionForm
              action={logoutAction}
              submitLabel="Log Out"
              variant="default"
              size="sm"
            />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] flex-1 px-3 py-4 print:p-0 sm:px-6 sm:py-6 lg:px-8">
          {children}
        </main>
      </div>

      {open ? (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 cursor-default bg-black/40 lg:hidden"
        />
      ) : null}

      <aside
        id="mobile-sidebar"
        aria-label="Navigasi utama seluler"
        aria-hidden={!open}
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-200 lg:hidden ${
          open ? "translate-x-0" : "pointer-events-none -translate-x-full"
        }`}
      >
        {open ? (
          <>
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E2E8F0] px-4 py-4">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  BizManage
                </p>
                <p className="mt-1 truncate text-sm font-semibold text-[#1E293B]">
                  {businessName}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Tutup menu"
                onClick={() => setOpen(false)}
                className="shrink-0 text-[#64748B]"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {renderNavigation(() => setOpen(false))}
            <div className="shrink-0 space-y-2 border-t border-[#E2E8F0] px-4 py-3">
              <p className="truncate text-xs text-[#64748B]">
                {username} · {role}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  render={<Link href="/change-password" />}
                  onClick={() => setOpen(false)}
                  variant="outline"
                  size="sm"
                  className="h-10 px-2 text-xs"
                >
                  Ganti Password
                </Button>
                <CompactActionForm
                  action={logoutAction}
                  submitLabel="Log Out"
                  variant="default"
                  size="sm"
                  className="[&_button]:h-10 [&_button]:w-full [&_button]:px-2 [&_button]:text-xs"
                />
              </div>
            </div>
          </>
        ) : null}
      </aside>
    </div>
  );
}
