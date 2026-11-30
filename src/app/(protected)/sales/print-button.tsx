"use client";

import { Button } from "@/components/ui";

export function PrintSaleButton() {
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
      Cetak Nota
    </Button>
  );
}
