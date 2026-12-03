"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui";

export function PrintSaleButton() {
  return (
    <Button
      type="button"
      variant="default"
      size="sm"
      onClick={() => window.print()}
      className="h-9 rounded-full bg-[#1d63dc] px-4 text-white shadow-xs hover:bg-[#1956c2]"
    >
      <Printer className="size-4" />
      <span>Cetak Nota</span>
    </Button>
  );
}
