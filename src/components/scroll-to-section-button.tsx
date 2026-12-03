"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import {
  stickyPrimaryButtonClass,
  stickySecondaryButtonClass,
} from "@/components/sticky-action-header";

export function ScrollToSectionButton({
  targetId,
  label,
  icon,
  tone = "secondary",
}: {
  targetId: string;
  label: string;
  icon?: ReactNode;
  tone?: "secondary" | "primary";
}) {
  function handleScroll() {
    const target = document.getElementById(targetId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <Button
      type="button"
      variant={tone === "primary" ? "default" : "outline"}
      size="sm"
      onClick={handleScroll}
      className={
        tone === "primary"
          ? stickyPrimaryButtonClass
          : stickySecondaryButtonClass
      }
    >
      {icon}
      <span>{label}</span>
    </Button>
  );
}
