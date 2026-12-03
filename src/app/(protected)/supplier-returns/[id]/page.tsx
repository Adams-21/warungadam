import Link from "next/link";
import { notFound } from "next/navigation";
import { Package, Plus } from "lucide-react";
import {
  Button,
  Panel,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { ScrollToSectionButton } from "@/components/scroll-to-section-button";
import {
  StickyActionHeader,
  stickyPrimaryButtonClass,
} from "@/components/sticky-action-header";
import { formatNumber, formatRupiah } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { uuidSchema } from "@/lib/schemas";
import type {
  SupplierReturnDetailItemView,
  SupplierReturnDetailView,
} from "../types";

export const instant = false;

export default async function SupplierReturnDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const row = await prisma.supplierReturns.findUnique({
    where: { id },
    select: {
      id: true,
      return_number: true,
      return_date: true,
      resolution_type: true,
      calculated_return_amount: true,
      return_amount: true,
      settlement_date: true,
      reason: true,
      purchase: {
        select: {
          purchase_number: true,
          supplier: { select: { name: true } },
        },
      },
      items: {
        select: {
          id: true,
          qty: true,
          unit_price: true,
          subtotal: true,
          variant: {
            select: {
              name: true,
              product: { select: { name: true } },
              unit: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  if (!row) notFound();

  const items: SupplierReturnDetailItemView[] = row.items.map((item) => ({
    id: item.id,
    variant_label: `${item.variant.product.name} - ${item.variant.name} (${item.variant.unit.name})`,
    qty: Number(item.qty),
    unit_price: Number(item.unit_price),
    subtotal: Number(item.subtotal),
  }));

  const detail: SupplierReturnDetailView = {
    id: row.id,
    return_number: row.return_number,
    purchase_number: row.purchase.purchase_number,
    supplier_name: row.purchase.supplier.name,
    return_date: row.return_date.toISOString(),
    resolution_type: row.resolution_type,
    calculated_return_amount: Number(row.calculated_return_amount),
    return_amount: Number(row.return_amount),
    settlement_date: row.settlement_date?.toISOString() ?? null,
    reason: row.reason,
    total_items: items.length,
    items,
  };

  return (
    <>
      <StickyActionHeader
        backHref="/supplier-returns"
        title={detail.return_number}
        ariaLabel="Header aksi retur supplier"
        badges={<StatusBadge status={detail.resolution_type} />}
        actions={
          <>
            <ScrollToSectionButton
              targetId="supplier-return-items"
              label="Barang Diretur"
              icon={<Package className="size-4" />}
            />
            <Button
              render={<Link href="/supplier-returns/new" />}
              variant="default"
              size="sm"
              className={stickyPrimaryButtonClass}
            >
              <Plus className="size-4" />
              <span>Retur Baru</span>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <Panel title="Penyelesaian">
          <StatusBadge status={detail.resolution_type} />
        </Panel>
        <Panel title="Nominal Final">
          <p className="text-lg font-semibold text-foreground">
            {formatRupiah(detail.return_amount)}
          </p>
          <p className="text-xs text-muted-foreground">
            Otomatis {formatRupiah(detail.calculated_return_amount)}
          </p>
        </Panel>
        <Panel title="Tanggal Realisasi">
          <p className="text-lg font-semibold text-foreground">
            {detail.settlement_date
              ? new Date(detail.settlement_date).toLocaleDateString("id-ID")
              : "-"}
          </p>
        </Panel>
        <Panel title="Alasan">
          <p className="text-sm text-foreground">{detail.reason}</p>
        </Panel>
      </div>

      <div id="supplier-return-items" className="mt-6 scroll-mt-36 sm:scroll-mt-32">
        <Panel title="Barang Diretur">
          <Table className="min-w-full divide-y divide-border">
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-muted/60">
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Varian</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Jumlah</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Harga Satuan</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border">
              {items.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/60">
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{item.variant_label}</TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatNumber(item.qty)}</TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatRupiah(item.unit_price)}</TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatRupiah(item.subtotal)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>
    </>
  );
}
