import Link from "next/link";
import { Button } from "@/components/ui";

export type InventoryTab = "products" | "packaging" | "mutations";

export function InventoryTabs({ active }: { active: InventoryTab }) {
  const tabs: Array<{ key: InventoryTab; label: string }> = [
    { key: "products", label: "Stok Produk & Batch FIFO" },
    { key: "packaging", label: "Stok Kemasan" },
    { key: "mutations", label: "Kartu Stok / Riwayat Mutasi" },
  ];

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-xs">
      {tabs.map((tab) => (
        <Button
          key={tab.key}
          render={<Link href={`/inventory?tab=${tab.key}`} />}
          variant={active === tab.key ? "default" : "ghost"}
          size="sm"
          aria-current={active === tab.key ? "page" : undefined}
        >
          {tab.label}
        </Button>
      ))}
    </div>
  );
}
