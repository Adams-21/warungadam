import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, CreditCard, History, PackageCheck, Plus } from "lucide-react";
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
import { resolvePaymentMethodLabel } from "@/components/shared/payment-method-helpers";
import { formatNumber, formatRupiah } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { uuidSchema } from "@/lib/schemas";
import { PurchaseTabs } from "../purchase-tabs";
import {
  paymentStatusLabel,
  paymentTypeLabel,
  purchaseStatusLabel,
  type GoodsReceiptView,
  type PurchaseDetailView,
  type SupplierPaymentView,
} from "../types";
import { ReceiveGoodsForm } from "./receive-goods-form";
import {
  SupplierPaymentForm,
  VoidSupplierPaymentForm,
} from "./supplier-payment-form";
import { markPurchasePaidOffAction } from "./actions";

export const instant = false;

type PurchaseDetailPageProps = {
  params: Promise<{ id: string }>;
};

function variantLabel(variant: { name: string; product: { name: string } }) {
  return `${variant.product.name} — ${variant.name}`;
}

export default async function PurchaseDetailPage({
  params,
}: PurchaseDetailPageProps) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const purchase = await prisma.purchases.findUnique({
    where: { id },
    include: {
      supplier: { select: { name: true } },
      items: {
        include: {
          variant: {
            select: {
              name: true,
              product: { select: { name: true } },
              unit: { select: { name: true } },
            },
          },
        },
      },
      goods_receipts: {
        orderBy: { received_at: "desc" },
        include: {
          items: {
            include: {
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
      },
      supplier_payments: { orderBy: { payment_date: "desc" } },
    },
  });

  if (!purchase) notFound();

  const itemViews = purchase.items.map((item) => ({
    id: item.id,
    variant_label: variantLabel(item.variant),
    unit_name: item.variant.unit.name,
    ordered_qty: item.ordered_qty.toNumber(),
    received_qty: item.received_qty.toNumber(),
    remaining_qty: item.ordered_qty.minus(item.received_qty).toNumber(),
    unit_price: Number(item.unit_price),
    subtotal: Number(item.unit_price) * item.ordered_qty.toNumber(),
  }));

  const goodsReceiptViews: GoodsReceiptView[] = purchase.goods_receipts.map(
    (receipt) => ({
      id: receipt.id,
      receipt_number: receipt.receipt_number,
      received_at: receipt.received_at.toISOString(),
      notes: receipt.notes ?? "",
      items: receipt.items.map((item) => ({
        variant_label: variantLabel(item.variant),
        qty: item.received_qty.toNumber(),
        unit_name: item.variant.unit.name,
      })),
    }),
  );

  const supplierPaymentViews: SupplierPaymentView[] =
    purchase.supplier_payments.map((payment) => ({
      id: payment.id,
      payment_date: payment.payment_date.toISOString(),
      amount: Number(payment.amount),
      payment_method: payment.payment_method,
      is_void: payment.is_void,
    }));

  const detail: PurchaseDetailView = {
    id: purchase.id,
    purchase_number: purchase.purchase_number,
    supplier_name: purchase.supplier.name,
    purchase_date: purchase.purchase_date.toISOString(),
    payment_type: purchase.payment_type,
    due_date: purchase.due_date?.toISOString() ?? null,
    total_amount: Number(purchase.total_amount),
    paid_amount: Number(purchase.paid_amount),
    remaining_amount: Number(purchase.remaining_amount),
    status: purchase.status,
    payment_status: purchase.payment_status,
    notes: purchase.notes ?? "",
    items: itemViews,
    goods_receipts: goodsReceiptViews,
    supplier_payments: supplierPaymentViews,
  };

  const canReceive =
    purchase.status !== "Diterima_seluruhnya" &&
    purchase.status !== "Dibatalkan" &&
    itemViews.some((item) => item.remaining_qty > 0);
  const canPay =
    purchase.status !== "Dibatalkan" &&
    purchase.remaining_amount > BigInt(0);
  const today = new Date().toISOString().slice(0, 10);


  return (
    <>
      <StickyActionHeader
        backHref="/purchases"
        title={purchase.purchase_number}
        ariaLabel="Header aksi pesanan pembelian"
        badges={
          <>
            <StatusBadge status={detail.status}>
              {purchaseStatusLabel(detail.status)}
            </StatusBadge>
            <StatusBadge status={detail.payment_status}>
              {paymentStatusLabel(detail.payment_status)}
            </StatusBadge>
          </>
        }
        actions={
          <>
            {canReceive && canPay ? (
              <>
                <ScrollToSectionButton
                  targetId="receive-goods-section"
                  label="Terima Barang"
                  icon={<PackageCheck className="size-4" />}
                />
                <QuickActionButton
                  action={markPurchasePaidOffAction}
                  hiddenFields={{ purchase_id: purchase.id }}
                  label="Tandai Lunas"
                  pendingLabel="Melunasi..."
                  icon={<CheckCircle2 className="size-4" />}
                />
                <ScrollToSectionButton
                  targetId="supplier-payment-section"
                  label="Catat Pembayaran"
                  icon={<CreditCard className="size-4" />}
                  tone="primary"
                />
              </>
            ) : canReceive ? (
              <>
                <ScrollToSectionButton
                  targetId="purchase-history-section"
                  label="Riwayat"
                  icon={<History className="size-4" />}
                />
                <ScrollToSectionButton
                  targetId="receive-goods-section"
                  label="Terima Barang"
                  icon={<PackageCheck className="size-4" />}
                  tone="primary"
                />
              </>
            ) : canPay ? (
              <>
                <ScrollToSectionButton
                  targetId="purchase-history-section"
                  label="Riwayat"
                  icon={<History className="size-4" />}
                />
                <QuickActionButton
                  action={markPurchasePaidOffAction}
                  hiddenFields={{ purchase_id: purchase.id }}
                  label="Tandai Lunas"
                  pendingLabel="Melunasi..."
                  icon={<CheckCircle2 className="size-4" />}
                />
                <ScrollToSectionButton
                  targetId="supplier-payment-section"
                  label="Catat Pembayaran"
                  icon={<CreditCard className="size-4" />}
                  tone="primary"
                />
              </>
            ) : (
              <>
                <ScrollToSectionButton
                  targetId="purchase-history-section"
                  label="Riwayat"
                  icon={<History className="size-4" />}
                />
                <Button
                  render={<Link href="/purchases/new" />}
                  variant="default"
                  size="sm"
                  className={stickyPrimaryButtonClass}
                >
                  <Plus className="size-4" />
                  <span>Pesanan Baru</span>
                </Button>
              </>
            )}
          </>
        }
      />
      <PurchaseTabs active="orders" />

      <Panel title="Ringkasan Pesanan">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Supplier
            </dt>
            <dd className="mt-1 text-sm text-foreground">{detail.supplier_name}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Tanggal Pesanan
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {new Date(detail.purchase_date).toLocaleDateString("id-ID")}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Tipe Pembayaran
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {paymentTypeLabel(detail.payment_type)}
              {detail.due_date
                ? ` · ${new Date(detail.due_date).toLocaleDateString("id-ID")}`
                : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Status
            </dt>
            <dd className="mt-1 flex flex-wrap gap-2">
              <StatusBadge status={detail.status}>
                {purchaseStatusLabel(detail.status)}
              </StatusBadge>
              <StatusBadge status={detail.payment_status}>
                {paymentStatusLabel(detail.payment_status)}
              </StatusBadge>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Total Pesanan
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {formatRupiah(detail.total_amount)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Sudah Dibayar
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {formatRupiah(detail.paid_amount)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Sisa Tagihan
            </dt>
            <dd className="mt-1 text-sm text-foreground">
              {formatRupiah(detail.remaining_amount)}
            </dd>
          </div>
          {detail.notes ? (
            <div className="sm:col-span-2 lg:col-span-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Catatan
              </dt>
              <dd className="mt-1 text-sm text-foreground">{detail.notes}</dd>
            </div>
          ) : null}
        </dl>
      </Panel>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow className="hover:bg-muted/60">
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Varian Produk</TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Dipesan</TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Diterima</TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sisa</TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Harga Satuan</TableHead>
              <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Subtotal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border">
            {itemViews.map((item) => (
              <TableRow key={item.id} className="hover:bg-muted/60">
                <TableCell className="px-3 py-3 align-top text-sm font-medium text-foreground">{item.variant_label}</TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                  {formatNumber(item.ordered_qty, 4)} {item.unit_name}
                </TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                  {formatNumber(item.received_qty, 4)} {item.unit_name}
                </TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                  {formatNumber(item.remaining_qty, 4)} {item.unit_name}
                </TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatRupiah(item.unit_price)}</TableCell>
                <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                  {formatRupiah(Math.round(item.subtotal))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {canReceive ? (
          <div id="receive-goods-section" className="scroll-mt-36 sm:scroll-mt-32">
            <Panel
              title="Terima Barang"
              description="Penerimaan membuat batch FIFO baru dan mencatat mutasi stok masuk."
            >
              <ReceiveGoodsForm
                items={itemViews}
                purchaseId={purchase.id}
                today={today}
              />
            </Panel>
          </div>
        ) : null}
        {canPay ? (
          <div id="supplier-payment-section" className="scroll-mt-36 sm:scroll-mt-32">
            <Panel
              title="Catat Pembayaran Supplier"
              description={`Sisa tagihan ${formatRupiah(detail.remaining_amount)}.`}
            >
              <SupplierPaymentForm
                purchaseId={purchase.id}
                remainingAmount={detail.remaining_amount}
                today={today}
              />
            </Panel>
          </div>
        ) : null}
      </div>

      <div id="purchase-history-section" className="mt-6 grid scroll-mt-36 gap-6 sm:scroll-mt-32 lg:grid-cols-2">
        <Panel title="Riwayat Penerimaan">
          {goodsReceiptViews.length === 0 ? (
            <EmptyState compact title="Belum ada penerimaan" />
          ) : (
            <div className="space-y-4">
              {goodsReceiptViews.map((receipt) => (
                <div
                  key={receipt.id}
                  className="rounded-xl border border-border p-3"
                >
                  <p className="text-sm font-medium text-foreground">
                    {receipt.receipt_number}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(receipt.received_at).toLocaleString("id-ID")}
                  </p>
                  <ul className="mt-2 space-y-1 text-sm text-foreground">
                    {receipt.items.map((item, index) => (
                      <li key={`${receipt.id}-${index}`}>
                        {item.variant_label}: {formatNumber(item.qty, 4)}{" "}
                        {item.unit_name}
                      </li>
                    ))}
                  </ul>
                  {receipt.notes ? (
                    <p className="mt-2 text-xs text-muted-foreground">{receipt.notes}</p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Riwayat Pembayaran">
          {supplierPaymentViews.length === 0 ? (
            <EmptyState compact title="Belum ada pembayaran" />
          ) : (
            <div className="space-y-3">
              {supplierPaymentViews.map((payment) => (
                <div
                  key={payment.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {formatRupiah(payment.amount)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(payment.payment_date).toLocaleDateString("id-ID")} ·{" "}
                      {resolvePaymentMethodLabel(payment.payment_method)}
                      {payment.is_void ? " · Dibatalkan" : ""}
                    </p>
                  </div>
                  {!payment.is_void ? (
                    <VoidSupplierPaymentForm
                      purchaseId={purchase.id}
                      paymentId={payment.id}
                    />
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
