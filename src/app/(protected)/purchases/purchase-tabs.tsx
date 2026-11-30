import Link from "next/link";
import { Button } from "@/components/ui";

export function PurchaseTabs({
  active,
}: {
  active: "orders" | "packaging";
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-xs">
      <Button
        render={<Link href="/purchases" />}
        variant={active === "orders" ? "default" : "ghost"}
        size="sm"
        aria-current={active === "orders" ? "page" : undefined}
      >
        Pesanan Produk
      </Button>
      <Button
        render={<Link href="/purchases/packaging" />}
        variant={active === "packaging" ? "default" : "ghost"}
        size="sm"
        aria-current={active === "packaging" ? "page" : undefined}
      >
        Pembelian Kemasan
      </Button>
    </div>
  );
}
