"use client";

import { CompactActionForm } from "@/components/compact-action-form";
import { Badge, Button } from "@/components/ui";
import type { ActionState } from "@/lib/action-state";
import { LogOut, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  accountSettingsNavigation,
  isActiveNavigation,
  navigationGroups,
  resolveCurrentPageTitle,
} from "./navigation-rules";
import { resolveAccountRoleLabel } from "./settings/settings-rules";

function UserBadge({ username, role }: { username: string; role: string }) {
  return (
    <Badge
      variant="outline"
      className="flex h-auto max-w-[8rem] items-center gap-1.5 rounded-full border-[#BFDBFE] bg-white/80 px-2.5 py-1 text-[11px] text-[#1D63DC] shadow-xs sm:max-w-none sm:text-xs"
    >
      <span className="truncate font-semibold">{username}</span>
      <span className="text-[#93C5FD]">•</span>
      <span className="truncate text-[#64748B]">
        {resolveAccountRoleLabel(role)}
      </span>
    </Badge>
  );
}

function AccountActions({
  pathname,
  logoutAction,
  onNavigate,
}: {
  pathname: string;
  logoutAction: () => Promise<ActionState>;
  onNavigate?: () => void;
}) {
  const active = isActiveNavigation(pathname, accountSettingsNavigation.href);

  return (
    <div className="shrink-0 border-t border-[#E2E8F0] px-3 py-3">
      <Link
        href={accountSettingsNavigation.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-2 rounded-xl border-l-4 px-3 py-2 text-sm leading-snug transition-colors ${
          active
            ? "border-[#1D63DC] bg-[#EFF6FF] font-semibold text-[#1D63DC]"
            : "border-transparent text-[#64748B] hover:bg-[#F4F6F9] hover:text-[#1E293B]"
        }`}
      >
        <Settings className="h-4 w-4 shrink-0" />
        <span>{accountSettingsNavigation.label}</span>
      </Link>
      <div className="mt-1">
        <CompactActionForm
          action={logoutAction}
          submitLabel={
            <span className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Log Out
            </span>
          }
          variant="ghost"
          size="sm"
          buttonClassName="h-9 w-full justify-start gap-2 rounded-xl px-3 text-sm text-[#64748B] hover:bg-[#EFF6FF] hover:text-[#1D63DC]"
        />
      </div>
    </div>
  );
}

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
      <aside className="hidden flex-col border-r border-[#E2E8F0] bg-batik-sidebar print:hidden lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="shrink-0 border-b border-[#E2E8F0] px-5 py-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            BizManage
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-[#1E293B]">
            {businessName}
          </p>
        </div>
        {renderNavigation()}
        <AccountActions pathname={pathname} logoutAction={logoutAction} />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-[#E2E8F0] bg-batik-topbar px-3 backdrop-blur print:hidden sm:gap-3 sm:px-6">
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
          </div>
          <UserBadge username={username} role={role} />
        </header>

        <main className="bg-main-canvas mx-auto w-full max-w-[1600px] flex-1 px-3 py-4 print:p-0 sm:px-6 sm:py-6 lg:px-8">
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col border-r border-[#E2E8F0] bg-batik-sidebar transition-transform duration-200 lg:hidden ${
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
            <AccountActions
              pathname={pathname}
              logoutAction={logoutAction}
              onNavigate={() => setOpen(false)}
            />
          </>
        ) : null}
      </aside>
    </div>
  );
}
