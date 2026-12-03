"use client";

import { Filter } from "lucide-react";
import { cn } from "cn";
import {
  Button,
  DateRangeFields,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  secondaryButtonClass,
} from "@/components/ui";
import { useState } from "react";

export function DashboardFilter({
  from,
  to,
  granularity,
}: {
  from: string;
  to: string;
  granularity: "daily" | "monthly";
}) {
  const [view, setView] = useState<"daily" | "monthly">(granularity);

  return (
    <form method="get" className="grid gap-4 md:grid-cols-4">
      <DateRangeFields
        from={from}
        to={to}
        fromLabel="Dari"
        toLabel="Sampai"
        className="md:col-span-2"
      />
      <div>
        <Label htmlFor="granularity" className="text-sm font-medium text-foreground">
          Tampilan Tren
        </Label>
        <input type="hidden" name="granularity" value={view} />
        <Select
          value={view}
          onValueChange={(value) => setView(value === "monthly" ? "monthly" : "daily")}
        >
          <SelectTrigger id="granularity" className="mt-1 h-10 w-full bg-card">
            <SelectValue placeholder="Pilih tampilan">
              {view === "monthly" ? "Bulanan" : "Harian"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Harian</SelectItem>
            <SelectItem value="monthly">Bulanan</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-end">
        <Button
          type="submit"
          variant="outline"
          className={cn(secondaryButtonClass, "h-10 w-full")}
        >
          <Filter className="size-4" />
          <span>Terapkan Filter</span>
        </Button>
      </div>
    </form>
  );
}
