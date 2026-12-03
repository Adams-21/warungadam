import { notFound } from "next/navigation";
import { BadgeCheck, SlidersHorizontal } from "lucide-react";
import {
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
import { StickyActionHeader } from "@/components/sticky-action-header";
import { formatNumber, formatRupiah } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { uuidSchema } from "@/lib/schemas";
import { markSaleSettledAction } from "../actions";
import { salePaymentMethodLabel } from "../sales-payment-helpers";
import { PrintSaleButton } from "../print-button";
import { SalePaymentPanel } from "../sale-payment-panel";
import {
  additionalFeeLabel,
  receiptPaymentStatusLabel,
  receiptRemainingAmount,
} from "../sales-receipt-helpers";
import { calculateAllocationSubtotalHpp } from "../sales-rules";
import {
  saleOrderStatusLabel,
  salePaymentStatusLabel,
  saleSettlementStatusLabel,
  saleStatusHistoryLabel,
  type SaleDetailView,
} from "../types";

export const instant = false;

type SaleDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SaleDetailPage({ params }: SaleDetailPageProps) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const [sale, settings] = await Promise.all([
    prisma.sales.findUnique({
      where: { id },
      include: {
        sales_channel: { select: { name: true } },
        package_size: { select: { name: true, dimension_label: true } },
        created_by: { select: { username: true } },
        payments: {
          where: { is_void: false },
          select: { amount: true },
        },
        items: {
          include: {
            variant: {
              select: {
                name: true,
                product: { select: { name: true } },
                unit: { select: { name: true } },
              },
            },
            batch_allocations: {
              include: {
                batch: {
                  select: { received_at: true, initial_qty: true },
                },
              },
            },
          },
        },
        packaging_usages: {
          include: {
            packaging_material: {
              select: {
                name: true,
                usage_unit: { select: { name: true } },
              },
            },
          },
        },
        status_histories: {
          orderBy: { created_at: "desc" },
          select: {
            id: true,
            status_group: true,
            old_status: true,
            new_status: true,
            reason: true,
            created_at: true,
          },
        },
      },
    }),
    prisma.businessSettings.findFirst({
      orderBy: { updated_at: "desc" },
      select: { business_name: true, address: true, phone: true },
    }),
  ]);

  if (!sale) notFound();

  const productCogs = sale.items.reduce(
    (sum, item) => sum + item.total_hpp_fifo,
    BigInt(0),
  );
  const packagingCogs = sale.packaging_usages.reduce(
    (sum, usage) => sum + (usage.adjusted_hpp ?? usage.calculated_hpp),
    BigInt(0),
  );
  const totalCogs = productCogs + packagingCogs;
  const paidAmount = sale.payments.reduce(
    (sum, payment) => sum + payment.amount,
    BigInt(0),
  );
  const changeAmount =
    paidAmount > sale.total_amount ? paidAmount - sale.total_amount : BigInt(0);

  const detail: SaleDetailView = {
    id: sale.id,
    transaction_number: sale.transaction_number,
    transaction_date: sale.transaction_date.toISOString(),
    channel_name: sale.sales_channel?.name ?? "-",
    external_order_number: sale.external_order_number ?? "",
    package_size_name: sale.package_size
      ? `${sale.package_size.name}${
          sale.package_size.dimension_label
            ? ` (${sale.package_size.dimension_label})`
            : ""
        }`
      : "Tanpa kemasan standar",
    created_by: sale.created_by.username,
    subtotal_amount: Number(sale.subtotal_amount),
    discount_amount: Number(sale.discount_amount),
    additional_fee_amount: Number(sale.additional_fee_amount),
    additional_fee_note: sale.additional_fee_note ?? "",
    total_amount: Number(sale.total_amount),
    paid_amount: Number(paidAmount),
    change_amount: Number(changeAmount),
    product_cogs: Number(productCogs),
    packaging_cogs: Number(packagingCogs),
    total_cogs: Number(totalCogs),
    gross_profit: Number(sale.total_amount - totalCogs),
    admin_fee_estimate_rate: sale.admin_fee_estimate_rate.toNumber(),
    admin_fee_estimate_amount: Number(sale.admin_fee_estimate_amount),
    order_status: sale.order_status,
    payment_status: sale.payment_status,
    payment_method: sale.payment_method,
    settlement_status: sale.settlement_status,
    is_stock_deducted: sale.is_stock_deducted,
    items: sale.items.map((item) => ({
      id: item.id,
      variant_label: `${item.variant.product.name} — ${item.variant.name}`,
      unit_name: item.variant.unit.name,
      qty: item.qty.toNumber(),
      unit_selling_price: Number(item.unit_selling_price),
      discount_amount: Number(item.discount_amount),
      subtotal_amount: Number(item.subtotal_amount),
      total_hpp_fifo: Number(item.total_hpp_fifo),
      allocations: item.batch_allocations
        .map((allocation) => ({
          batch_id: allocation.batch_id,
          allocated_qty: allocation.allocated_qty.toNumber(),
          reversed_qty: allocation.reversed_qty.toNumber(),
          batch_unit_cost: Number(allocation.batch_unit_cost),
          received_at: allocation.batch.received_at.toISOString(),
          subtotal_hpp: Number(
            calculateAllocationSubtotalHpp(
              allocation.batch_unit_cost,
              allocation.allocated_qty,
              allocation.reversed_qty,
            ),
          ),
        }))
        .sort(
          (left, right) =>
            new Date(left.received_at).getTime() -
            new Date(right.received_at).getTime(),
        ),
    })),
    packaging_usages: sale.packaging_usages.map((usage) => ({
      id: usage.id,
      material_name: usage.packaging_material.name,
      usage_unit_name: usage.packaging_material.usage_unit.name,
      standard_usage_qty: usage.standard_usage_qty.toNumber(),
      actual_usage_qty: usage.actual_usage_qty.toNumber(),
      unit_cost_snapshot: usage.unit_cost_snapshot.toNumber(),
      calculated_hpp: Number(usage.calculated_hpp),
      adjusted_hpp: usage.adjusted_hpp === null ? null : Number(usage.adjusted_hpp),
      final_hpp: Number(usage.adjusted_hpp ?? usage.calculated_hpp),
    })),
    status_histories: sale.status_histories.map((history) => ({
      id: history.id,
      status_group: history.status_group,
      old_status: history.old_status,
      new_status: history.new_status,
      reason: history.reason ?? "",
      created_at: history.created_at.toISOString(),
    })),
  };

  const hasDiscount = detail.discount_amount > 0;
  const hasAdditionalFee = detail.additional_fee_amount > 0;
  const additionalFeeRowLabel = additionalFeeLabel(detail.additional_fee_note);
  const storeName = settings?.business_name ?? "BizManage";
  const storeContact = [settings?.address, settings?.phone]
    .filter((value): value is string => Boolean(value && value.trim()))
    .join(" • ");
  const receiptDate = new Date(detail.transaction_date);
  const receiptDateLabel = receiptDate.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const receiptTimeLabel = receiptDate.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const receiptStatus = receiptPaymentStatusLabel(detail.payment_status);
  const remainingAmount = receiptRemainingAmount(
    detail.total_amount,
    detail.paid_amount,
  );
  const canMarkSettled =
    detail.order_status !== "Dibatalkan" &&
    (detail.settlement_status === "Belum_cair" ||
      detail.settlement_status === "Sebagian_cair");

  return (
    <>
      <StickyActionHeader
        backHref="/sales"
        title={detail.transaction_number}
        ariaLabel="Header aksi transaksi"
        badges={
          <>
            <StatusBadge status={detail.order_status}>
              {saleOrderStatusLabel(detail.order_status)}
            </StatusBadge>
            <StatusBadge status={detail.payment_status}>
              {salePaymentStatusLabel(detail.payment_status)}
            </StatusBadge>
            <StatusBadge status={detail.settlement_status}>
              {saleSettlementStatusLabel(detail.settlement_status)}
            </StatusBadge>
          </>
        }
        actions={
          <>
            <ScrollToSectionButton
              targetId="update-status-section"
              label="Update Status"
              icon={<SlidersHorizontal className="size-4" />}
            />
            {canMarkSettled ? (
              <QuickActionButton
                action={markSaleSettledAction}
                hiddenFields={{ id: detail.id }}
                label="Tandai Sudah Dicairkan"
                pendingLabel="Mencairkan..."
                icon={<BadgeCheck className="size-4" />}
              />
            ) : null}
            <PrintSaleButton />
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <Panel
          title="Detail Internal"
          description="Informasi operasional ini tidak ikut tercetak pada nota pelanggan."
          className="card-saas print:hidden"
        >
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Petugas
              </dt>
              <dd className="mt-1 text-sm text-foreground">{detail.created_by}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                No. Eksternal
              </dt>
              <dd className="mt-1 text-sm text-foreground">
                {detail.external_order_number || "-"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Ukuran Paket
              </dt>
              <dd className="mt-1 text-sm text-foreground">
                {detail.package_size_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Status
              </dt>
              <dd className="mt-1 flex flex-wrap gap-2">
                <StatusBadge status={detail.order_status}>
                  {saleOrderStatusLabel(detail.order_status)}
                </StatusBadge>
                <StatusBadge status={detail.payment_status}>
                  {salePaymentStatusLabel(detail.payment_status)}
                </StatusBadge>
                <StatusBadge status={detail.settlement_status}>
                  {saleSettlementStatusLabel(detail.settlement_status)}
                </StatusBadge>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Stok Produk
              </dt>
              <dd className="mt-1">
                <StatusBadge
                  status={detail.is_stock_deducted ? "Sudah dipotong" : "Belum dipotong"}
                  tone={detail.is_stock_deducted ? "success" : "warning"}
                />
              </dd>
            </div>
          </dl>
        </Panel>

        <section
          aria-label="Nota penjualan"
          className="mx-auto w-full max-w-md bg-white p-4 font-mono text-xs leading-relaxed text-neutral-900 shadow-lg shadow-black/5 sm:p-5 print:w-full print:max-w-none print:p-0 print:shadow-none"
        >
          <header className="text-center">
            <p className="break-words text-sm font-bold uppercase tracking-wide">
              {storeName}
            </p>
            {storeContact ? (
              <p className="mt-1 break-words text-[11px] text-neutral-700">
                {storeContact}
              </p>
            ) : null}
          </header>

          <div className="my-3 border-t border-dashed border-neutral-400" />

          <dl className="space-y-1">
            <div className="flex justify-between gap-3">
              <dt className="text-neutral-700">No. Nota</dt>
              <dd className="break-all text-right font-medium">
                {detail.transaction_number}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-neutral-700">Tanggal</dt>
              <dd className="text-right">{receiptDateLabel}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-neutral-700">Jam</dt>
              <dd className="text-right tabular-nums">{receiptTimeLabel}</dd>
            </div>
            {detail.external_order_number ? (
              <div className="flex justify-between gap-3">
                <dt className="text-neutral-700">No. Pesanan</dt>
                <dd className="break-all text-right">
                  {detail.external_order_number}
                </dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-3">
              <dt className="text-neutral-700">Status</dt>
              <dd className="text-right font-bold">{receiptStatus}</dd>
            </div>
          </dl>

          <div className="my-3 border-t border-dashed border-neutral-400" />

          <div className="space-y-3">
            {detail.items.map((item) => (
              <div key={item.id} className="space-y-0.5">
                <p className="break-words font-medium leading-snug">
                  {item.variant_label}
                </p>
                <div className="flex justify-between gap-3">
                  <span className="tabular-nums">
                    {formatNumber(item.qty, 4)} {item.unit_name} x{" "}
                    {formatRupiah(item.unit_selling_price)}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {formatRupiah(item.subtotal_amount)}
                  </span>
                </div>
                {item.discount_amount > 0 ? (
                  <div className="flex justify-between gap-3 pl-3 text-[11px] text-neutral-700">
                    <span>Diskon item</span>
                    <span className="tabular-nums">
                      -{formatRupiah(item.discount_amount)}
                    </span>
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          <div className="my-3 border-t border-dashed border-neutral-400" />

          <dl className="space-y-1">
            <div className="flex justify-between gap-3">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">
                {formatRupiah(detail.subtotal_amount)}
              </dd>
            </div>
            {hasDiscount ? (
              <div className="flex justify-between gap-3">
                <dt>Diskon</dt>
                <dd className="tabular-nums">
                  -{formatRupiah(detail.discount_amount)}
                </dd>
              </div>
            ) : null}
            {hasAdditionalFee ? (
              <div className="flex justify-between gap-3">
                <dt className="break-words pr-2">{additionalFeeRowLabel}</dt>
                <dd className="shrink-0 tabular-nums">
                  {formatRupiah(detail.additional_fee_amount)}
                </dd>
              </div>
            ) : null}
            <div className="mt-2 flex justify-between gap-3 border-t border-dashed border-neutral-400 pt-2 text-sm font-bold">
              <dt>TOTAL</dt>
              <dd className="tabular-nums">{formatRupiah(detail.total_amount)}</dd>
            </div>
          </dl>

          <div className="my-3 border-t border-dashed border-neutral-400" />

          <dl className="space-y-1">
            <div className="flex justify-between gap-3">
              <dt className="text-neutral-700">Metode Bayar</dt>
              <dd className="break-words text-right">
                {salePaymentMethodLabel(detail.payment_method)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-neutral-700">Jumlah Dibayar</dt>
              <dd className="text-right tabular-nums">
                {formatRupiah(detail.paid_amount)}
              </dd>
            </div>
            {detail.change_amount > 0 ? (
              <div className="flex justify-between gap-3">
                <dt className="text-neutral-700">Kembalian</dt>
                <dd className="text-right tabular-nums">
                  {formatRupiah(detail.change_amount)}
                </dd>
              </div>
            ) : null}
            {remainingAmount > 0 ? (
              <div className="flex justify-between gap-3">
                <dt className="text-neutral-700">Sisa Tagihan</dt>
                <dd className="text-right font-bold tabular-nums">
                  {formatRupiah(remainingAmount)}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="my-3 border-t border-dashed border-neutral-400" />

          <footer className="space-y-1 text-center">
            <p className="font-medium">Terima kasih telah berbelanja</p>
            <p className="text-[11px] text-neutral-700">
              Barang yang sudah dibeli tidak dapat ditukar/dikembalikan
            </p>
          </footer>
        </section>

        <div className="space-y-4 print:hidden lg:space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Panel title="Penjualan Bruto">
              <p className="text-xl font-semibold text-foreground">
                {formatRupiah(detail.total_amount)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Subtotal {formatRupiah(detail.subtotal_amount)} · Diskon{" "}
                {formatRupiah(detail.discount_amount)} · Tambahan{" "}
                {formatRupiah(detail.additional_fee_amount)}
              </p>
            </Panel>
            <Panel title="HPP Produk (FIFO)">
              <p className="text-xl font-semibold text-foreground">
                {formatRupiah(detail.product_cogs)}
              </p>
            </Panel>
            <Panel title="HPP Kemasan">
              <p className="text-xl font-semibold text-foreground">
                {formatRupiah(detail.packaging_cogs)}
              </p>
            </Panel>
            <Panel title="Laba Kotor">
              <p className="text-xl font-semibold text-foreground">
                {formatRupiah(detail.gross_profit)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Estimasi admin {formatRupiah(detail.admin_fee_estimate_amount)} (
                {formatNumber(detail.admin_fee_estimate_rate, 2)}%)
              </p>
            </Panel>
          </div>

          <div id="update-status-section" className="scroll-mt-36 sm:scroll-mt-32">
            <Panel
              title="Update Status & Pembayaran"
              description="Perubahan status dan metode bayar tercatat otomatis pada riwayat transaksi."
            >
              <SalePaymentPanel
                saleId={detail.id}
                orderStatus={detail.order_status}
                paymentStatus={detail.payment_status}
                paymentMethod={detail.payment_method}
                settlementStatus={detail.settlement_status}
                isStockDeducted={detail.is_stock_deducted}
              />
            </Panel>
          </div>

          <div className="rounded-xl border border-border bg-card shadow-xs">
            <Table>
              <TableHeader className="bg-muted">
                <TableRow className="hover:bg-muted/60">
                  <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Varian</TableHead>
                  <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Jumlah</TableHead>
                  <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Harga Jual</TableHead>
                  <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Diskon</TableHead>
                  <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Subtotal</TableHead>
                  <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">HPP FIFO</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border">
                {detail.items.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/60">
                    <TableCell className="px-3 py-3 align-top text-sm font-medium text-foreground">
                      {item.variant_label}
                      <div className="mt-2 space-y-1">
                        {item.allocations.map((allocation) => (
                          <p
                            key={allocation.batch_id}
                            className="text-xs text-muted-foreground"
                          >
                            Batch {allocation.batch_id.slice(0, 8)} ·{" "}
                            {new Date(allocation.received_at).toLocaleDateString(
                              "id-ID",
                            )}{" "}
                            · {formatNumber(allocation.allocated_qty, 4)} ×{" "}
                            {formatRupiah(allocation.batch_unit_cost)} ={" "}
                            {formatRupiah(allocation.subtotal_hpp)}
                          </p>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                      {formatNumber(item.qty, 4)} {item.unit_name}
                    </TableCell>
                    <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                      {formatRupiah(item.unit_selling_price)}
                    </TableCell>
                    <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatRupiah(item.discount_amount)}</TableCell>
                    <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatRupiah(item.subtotal_amount)}</TableCell>
                    <TableCell className="px-3 py-3 align-top text-sm text-foreground">{formatRupiah(item.total_hpp_fifo)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Rincian Kemasan">
              {detail.packaging_usages.length === 0 ? (
                <EmptyState
                  compact
                  title="Tidak memakai material kemasan"
                  description="Transaksi ini tidak memakai material kemasan."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-muted/60">
                      <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Material</TableHead>
                      <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Standar</TableHead>
                      <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Aktual</TableHead>
                      <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">HPP</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-border">
                    {detail.packaging_usages.map((usage) => (
                      <TableRow key={usage.id} className="hover:bg-muted/60">
                        <TableCell className="px-3 py-3 align-top text-sm font-medium text-foreground">
                          {usage.material_name}
                        </TableCell>
                        <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                          {formatNumber(usage.standard_usage_qty, 4)}{" "}
                          {usage.usage_unit_name}
                        </TableCell>
                        <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                          {formatNumber(usage.actual_usage_qty, 4)}{" "}
                          {usage.usage_unit_name}
                        </TableCell>
                        <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                          {formatRupiah(usage.final_hpp)}
                          <span className="block text-xs text-muted-foreground">
                            Hitung {formatRupiah(usage.calculated_hpp)}
                            {usage.adjusted_hpp !== null
                              ? ` · Disesuaikan ${formatRupiah(usage.adjusted_hpp)}`
                              : ""}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Panel>

            <Panel title="Riwayat Status">
              {detail.status_histories.length === 0 ? (
                <EmptyState compact title="Belum ada riwayat status" />
              ) : (
                <div className="space-y-3">
                  {detail.status_histories.map((history) => (
                    <div
                      key={history.id}
                      className="rounded-xl border border-border p-3"
                    >
                      <p className="text-sm font-medium text-foreground">
                        {history.status_group}:{" "}
                        {history.old_status
                          ? `${saleStatusHistoryLabel(
                              history.status_group,
                              history.old_status,
                            )} → `
                          : ""}
                        {saleStatusHistoryLabel(
                          history.status_group,
                          history.new_status,
                        )}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(history.created_at).toLocaleString("id-ID")}
                      </p>
                      {history.reason ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {history.reason}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>
      </div>
    </>
  );
}
