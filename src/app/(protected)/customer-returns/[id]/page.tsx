import { ReturnClaimStatus, ReturnFundStatus } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Plus, SlidersHorizontal } from "lucide-react";
import {
  Button,
  EmptyState,
  Panel,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { QuickActionButton } from "@/components/quick-action-button";
import { ScrollToSectionButton } from "@/components/scroll-to-section-button";
import {
  StickyActionHeader,
  stickyPrimaryButtonClass,
} from "@/components/sticky-action-header";
import { toDateInputValue } from "@/lib/date-range";
import { formatNumber, formatRupiah } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { uuidSchema } from "@/lib/schemas";
import { completeCustomerReturnAction } from "../actions";
import { validateCompleteCustomerReturn } from "../customer-return-rules";
import { CustomerReturnStatusForms } from "../customer-return-status-forms";
import type {
  CustomerReturnDetailItemView,
  CustomerReturnDetailView,
  CustomerReturnStatusHistoryView,
} from "../types";

export const instant = false;

export default async function CustomerReturnDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const row = await prisma.customerReturns.findUnique({
    where: { id },
    select: {
      id: true,
      return_number: true,
      return_date: true,
      reason: true,
      claim_status: true,
      fund_status: true,
      refund_amount: true,
      refund_paid_date: true,
      original_sale: { select: { transaction_number: true } },
      items: {
        select: {
          id: true,
          qty: true,
          condition: true,
          restored_hpp_amount: true,
          variant: {
            select: {
              name: true,
              product: { select: { name: true } },
              unit: { select: { name: true } },
            },
          },
          sale_item: {
            select: {
              variant: {
                select: {
                  name: true,
                  product: { select: { name: true } },
                },
              },
            },
          },
        },
      },
      status_histories: {
        orderBy: { created_at: "asc" },
        select: {
          id: true,
          status_group: true,
          old_status: true,
          new_status: true,
          notes: true,
          created_at: true,
          created_by: { select: { username: true } },
        },
      },
    },
  });

  if (!row) notFound();

  const items: CustomerReturnDetailItemView[] = row.items.map((item) => ({
    id: item.id,
    variant_label: `${item.variant.product.name} - ${item.variant.name} (${item.variant.unit.name})`,
    sale_item_id: item.sale_item?.variant
      ? `${item.sale_item.variant.product.name} - ${item.sale_item.variant.name}`
      : null,
    sale_item_label:
      item.sale_item && item.sale_item.variant
        ? `${item.sale_item.variant.product.name} - ${item.sale_item.variant.name}`
        : null,
    qty: Number(item.qty),
    condition: item.condition,
    restored_hpp_amount: Number(item.restored_hpp_amount),
  }));

  const histories: CustomerReturnStatusHistoryView[] = row.status_histories.map(
    (history) => ({
      id: history.id,
      status_group: history.status_group,
      old_status: history.old_status ?? "-",
      new_status: history.new_status,
      notes: history.notes,
      created_at: history.created_at.toISOString(),
      created_by_name: history.created_by.username,
    }),
  );

  const detail: CustomerReturnDetailView = {
    id: row.id,
    return_number: row.return_number,
    original_sale_number: row.original_sale?.transaction_number ?? null,
    return_date: row.return_date.toISOString(),
    reason: row.reason,
    claim_status: row.claim_status,
    fund_status: row.fund_status,
    refund_amount: Number(row.refund_amount),
    total_items: items.length,
    items,
    status_histories: histories,
  };

  const canComplete =
    validateCompleteCustomerReturn({
      claim_status: row.claim_status,
      fund_status: row.fund_status,
    }) === null;

  return (
    <>
      <StickyActionHeader
        backHref="/customer-returns"
        title={detail.return_number}
        ariaLabel="Header aksi retur pelanggan"
        badges={
          <>
            <StatusBadge status={detail.claim_status} />
            <StatusBadge status={detail.fund_status} />
          </>
        }
        actions={
          <>
            <ScrollToSectionButton
              targetId="update-status-section"
              label="Update Status"
              icon={<SlidersHorizontal className="size-4" />}
            />
            {canComplete ? (
              <QuickActionButton
                action={completeCustomerReturnAction}
                hiddenFields={{ id: detail.id }}
                label="Selesaikan Retur"
                pendingLabel="Menyelesaikan..."
                icon={<CheckCircle2 className="size-4" />}
              />
            ) : null}
            <Button
              render={<Link href="/customer-returns/new" />}
              variant="default"
              size="sm"
              className={stickyPrimaryButtonClass}
            >
              <Plus className="size-4" />
              <span>Catat Retur Baru</span>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <Panel title="Status Klaim">
          <StatusBadge status={detail.claim_status} />
        </Panel>
        <Panel title="Status Dana">
          <StatusBadge status={detail.fund_status} />
          {row.refund_paid_date ? (
            <p className="text-xs text-muted-foreground">
              Dibayar {new Date(row.refund_paid_date).toLocaleDateString("id-ID")}
            </p>
          ) : null}
        </Panel>
        <Panel title="Total Dana Retur">
          <p className="text-lg font-semibold text-foreground">
            {formatRupiah(detail.refund_amount)}
          </p>
        </Panel>
        <Panel title="Alasan">
          <p className="text-sm text-foreground">{detail.reason}</p>
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="Barang Retur">
          <Table className="min-w-full divide-y divide-border">
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-muted/60">
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Varian</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Item Transaksi</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Jumlah</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Kondisi</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">HPP Dipulihkan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border">
              {items.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/60">
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{item.variant_label}</TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{item.sale_item_label ?? "Tanpa referensi"}</TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatNumber(item.qty)}</TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{item.condition}</TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatRupiah(item.restored_hpp_amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>

      <div id="update-status-section" className="mt-6 scroll-mt-36 sm:scroll-mt-32">
        <Panel title="Perbarui Status">
          <CustomerReturnStatusForms
            id={detail.id}
            claimStatus={detail.claim_status}
            fundStatus={detail.fund_status}
            refundPaidDate={
              row.refund_paid_date ? toDateInputValue(row.refund_paid_date) : null
            }
            claimStatuses={Object.values(ReturnClaimStatus)}
            fundStatuses={Object.values(ReturnFundStatus)}
          />
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="Riwayat Status">
          {histories.length === 0 ? (
            <EmptyState compact title="Belum ada riwayat status" />
          ) : (
            <ul className="space-y-3">
              {histories.map((history) => (
                <li key={history.id} className="rounded-xl border border-border p-3">
                  <p className="text-sm font-medium text-foreground">
                    {history.status_group}: {history.old_status} → {history.new_status}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(history.created_at).toLocaleString("id-ID")} · {history.created_by_name}
                  </p>
                  {history.notes ? (
                    <p className="mt-1 text-sm text-foreground">{history.notes}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
