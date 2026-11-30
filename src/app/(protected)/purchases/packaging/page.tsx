import {
  PageHeading,
  Panel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { formatNumber, formatRupiah } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { PurchaseTabs } from "../purchase-tabs";
import type {
  PackagingMaterialOptionView,
  PackagingPurchaseView,
} from "../types";
import { PackagingPurchaseForm } from "./packaging-purchase-form";

export const instant = false;

export default async function PackagingPurchasesPage() {
  const [materials, purchases] = await Promise.all([
    prisma.packagingMaterials.findMany({
      where: { is_active: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        conversion_factor: true,
        stock_qty: true,
        average_unit_cost: true,
        purchase_unit: { select: { name: true } },
        usage_unit: { select: { name: true } },
      },
    }),
    prisma.packagingPurchases.findMany({
      orderBy: { purchase_date: "desc" },
      include: {
        items: {
          include: {
            packaging_material: {
              select: {
                name: true,
                purchase_unit: { select: { name: true } },
                usage_unit: { select: { name: true } },
              },
            },
          },
        },
      },
    }),
  ]);

  const materialViews: PackagingMaterialOptionView[] = materials.map(
    (material) => ({
      id: material.id,
      name: material.name,
      purchase_unit_name: material.purchase_unit.name,
      usage_unit_name: material.usage_unit.name,
      conversion_factor: material.conversion_factor.toNumber(),
      stock_qty: material.stock_qty.toNumber(),
      average_unit_cost: material.average_unit_cost.toNumber(),
    }),
  );

  const purchaseViews: PackagingPurchaseView[] = purchases.map((purchase) => ({
    id: purchase.id,
    purchase_number: purchase.purchase_number,
    purchase_date: purchase.purchase_date.toISOString(),
    total_amount: Number(purchase.total_amount),
    notes: purchase.notes ?? "",
    items: purchase.items.map((item) => ({
      material_name: item.packaging_material.name,
      purchase_qty: item.purchase_qty.toNumber(),
      purchase_unit_name: item.packaging_material.purchase_unit.name,
      converted_usage_qty: item.converted_usage_qty.toNumber(),
      usage_unit_name: item.packaging_material.usage_unit.name,
      subtotal: Number(item.subtotal),
    })),
  }));


  return (
    <>
      <PageHeading
        title="Pembelian Kemasan"
        description="Catat pembelian material kemasan, konversi ke satuan pakai, dan perbarui biaya rata-rata."
      />
      <PurchaseTabs active="packaging" />

      <Panel
        title="Pembelian Kemasan Baru"
        description="Jumlah beli dikonversi ke satuan pakai sesuai faktor konversi material."
      >
        <PackagingPurchaseForm
          materials={materialViews}
          today={new Date().toISOString().slice(0, 10)}
        />
      </Panel>

      <div className="mt-6">
        <Panel title="Riwayat Pembelian Kemasan">
          {purchaseViews.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada pembelian kemasan.</p>
          ) : (
            <div className="space-y-4">
              {purchaseViews.map((purchase) => (
                <div
                  key={purchase.id}
                  className="rounded-xl border border-border p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {purchase.purchase_number}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(purchase.purchase_date).toLocaleDateString(
                          "id-ID",
                        )}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {formatRupiah(purchase.total_amount)}
                    </p>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm text-foreground">
                    {purchase.items.map((item, index) => (
                      <li key={`${purchase.id}-${index}`}>
                        {item.material_name}: {formatNumber(item.purchase_qty, 4)}{" "}
                        {item.purchase_unit_name} →{" "}
                        {formatNumber(item.converted_usage_qty, 4)}{" "}
                        {item.usage_unit_name} ·{" "}
                        {formatRupiah(item.subtotal)}
                      </li>
                    ))}
                  </ul>
                  {purchase.notes ? (
                    <p className="mt-2 text-xs text-muted-foreground">{purchase.notes}</p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow className="hover:bg-muted/60">
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Material
              </TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Stok Satuan Pakai
              </TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Biaya Rata-rata
              </TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Konversi
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {materialViews.map((material) => (
              <TableRow key={material.id} className="hover:bg-muted/60">
                <TableCell className="px-3 py-3 align-top text-sm font-medium text-foreground">
                  {material.name}
                </TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                  {formatNumber(material.stock_qty, 4)} {material.usage_unit_name}
                </TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                  {formatRupiah(Math.round(material.average_unit_cost))}
                </TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                  1 {material.purchase_unit_name} ={" "}
                  {formatNumber(material.conversion_factor, 4)}{" "}
                  {material.usage_unit_name}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
