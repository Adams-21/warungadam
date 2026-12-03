import { TrendBadge } from "@/components/dashboard/trend-badge";
import {
  Button,
  EmptyState,
  PageHeading,
  Panel,
  StatCard,
  StatusBadge,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import { formatNumber, formatRupiah } from "@/lib/format";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { DashboardChart } from "./dashboard-chart";
import { DashboardFilter } from "./dashboard-filter";
import {
  aggregateDashboard,
  calculateDashboardSaleCogs,
} from "./dashboard-rules";
import {
  calculateKpiTrend,
  previousPeriod,
  startOfNextDay,
  type KpiTrend,
} from "./dashboard-trend";

export const instant = false;

type SearchParams = Promise<{
  date_from?: string;
  date_to?: string;
  granularity?: string;
}>;

function parseInputDate(value: string | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function toInputDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const saleSelect = {
  id: true,
  transaction_number: true,
  transaction_date: true,
  order_status: true,
  payment_status: true,
  settlement_status: true,
  total_amount: true,
  admin_fee_estimate_amount: true,
  admin_fee_actual_amount: true,
  items: {
    select: {
      total_hpp_fifo: true,
      customer_return_items: { select: { restored_hpp_amount: true } },
    },
  },
  packaging_usages: {
    select: { calculated_hpp: true, adjusted_hpp: true },
  },
};

const refundSelect = { refund_paid_date: true, refund_amount: true };
const expenseSelect = { expense_date: true, amount: true, is_void: true };
const writeOffSelect = { created_at: true, loss_value: true };

type DashboardSaleRow = {
  id: string;
  transaction_number: string;
  transaction_date: Date;
  order_status: string;
  payment_status: string;
  settlement_status: string;
  total_amount: bigint;
  admin_fee_estimate_amount: bigint;
  admin_fee_actual_amount: bigint | null;
  items: Array<{
    total_hpp_fifo: bigint;
    customer_return_items: Array<{ restored_hpp_amount: bigint }>;
  }>;
  packaging_usages: Array<{
    calculated_hpp: bigint;
    adjusted_hpp: bigint | null;
  }>;
};

function toDashboardSaleRecord(sale: DashboardSaleRow) {
  const cogs = calculateDashboardSaleCogs(sale);
  return {
    id: sale.id,
    transaction_number: sale.transaction_number,
    transaction_date: sale.transaction_date,
    order_status: sale.order_status,
    payment_status: sale.payment_status,
    settlement_status: sale.settlement_status,
    total_amount: sale.total_amount,
    product_cogs: cogs.product_cogs,
    packaging_cogs: cogs.packaging_cogs,
    admin_fee_estimate_amount: sale.admin_fee_estimate_amount,
    admin_fee_actual_amount: sale.admin_fee_actual_amount,
  };
}

type KpiCard = {
  label: string;
  value: string;
  note: string;
  tone: "default" | "info" | "success" | "warning" | "danger" | "neutral";
  trend?: KpiTrend;
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireAuth();
  const params = await searchParams;
  const today = new Date();

  const requestedFrom = parseInputDate(params.date_from) ?? today;
  const requestedTo = parseInputDate(params.date_to) ?? today;
  const from =
    requestedFrom <= requestedTo ? requestedFrom : requestedTo;
  const to = requestedFrom <= requestedTo ? requestedTo : requestedFrom;
  const fromStart = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const toNextDay = new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1);
  const granularity = params.granularity === "monthly" ? "monthly" : "daily";
  const fromValue = toInputDate(from);
  const toValue = toInputDate(to);
  const dateRange = { gte: fromStart, lt: toNextDay };
  const comparisonPeriod = previousPeriod(fromStart, to);
  const comparisonDateRange = {
    gte: comparisonPeriod.from,
    lt: startOfNextDay(comparisonPeriod.to),
  };

  const [settings, sales, refunds, expenses, writeOffs, productBatches, packagingMaterials, lowStockProducts, lowStockPackaging, bills, previousSales, previousRefunds, previousExpenses, previousWriteOffs] =
    await Promise.all([
      prisma.businessSettings.findFirst({
        orderBy: { updated_at: "desc" },
        select: { business_name: true, address: true, phone: true },
      }),
      prisma.sales.findMany({
        where: {
          transaction_date: dateRange,
          order_status: { not: "Dibatalkan" },
        },
        orderBy: { transaction_date: "desc" },
        select: saleSelect,
      }),
      prisma.customerReturns.findMany({
        where: {
          refund_paid_date: dateRange,
          fund_status: "Dana_dikembalikan",
        },
        select: refundSelect,
      }),
      prisma.expenses.findMany({
        where: { expense_date: dateRange, is_void: false },
        select: expenseSelect,
      }),
      prisma.stockWriteOffs.findMany({
        where: { created_at: dateRange },
        select: writeOffSelect,
      }),
      prisma.stockBatches.findMany({
        select: { remaining_qty: true, unit_cost: true },
      }),
      prisma.packagingMaterials.findMany({
        where: { is_active: true },
        select: { stock_qty: true, average_unit_cost: true },
      }),
      prisma.productVariants.findMany({
        where: { is_active: true, min_stock: { not: null } },
        orderBy: [{ product: { name: "asc" } }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          stock_qty: true,
          min_stock: true,
          product: { select: { name: true } },
          unit: { select: { name: true } },
        },
      }),
      prisma.packagingMaterials.findMany({
        where: { is_active: true, min_stock: { not: null } },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          stock_qty: true,
          min_stock: true,
          purchase_unit: { select: { name: true } },
        },
      }),
      prisma.purchases.findMany({
        where: { remaining_amount: { gt: 0 } },
        orderBy: { due_date: "asc" },
        select: {
          id: true,
          purchase_number: true,
          purchase_date: true,
          due_date: true,
          remaining_amount: true,
          supplier: { select: { name: true } },
        },
      }),
      prisma.sales.findMany({
        where: {
          transaction_date: comparisonDateRange,
          order_status: { not: "Dibatalkan" },
        },
        select: saleSelect,
      }),
      prisma.customerReturns.findMany({
        where: {
          refund_paid_date: comparisonDateRange,
          fund_status: "Dana_dikembalikan",
        },
        select: refundSelect,
      }),
      prisma.expenses.findMany({
        where: { expense_date: comparisonDateRange, is_void: false },
        select: expenseSelect,
      }),
      prisma.stockWriteOffs.findMany({
        where: { created_at: comparisonDateRange },
        select: writeOffSelect,
      }),
    ]);

  const dashboard = aggregateDashboard({
    period: { from: fromStart, to, asOf: today },
    sales: sales.map(toDashboardSaleRecord),
    refunds,
    expenses,
    write_offs: writeOffs,
    product_batches: productBatches,
    packaging_materials: packagingMaterials,
    low_stock_products: lowStockProducts.map((variant) => ({
      id: variant.id,
      label: `${variant.product.name} - ${variant.name} (${variant.unit.name})`,
      stock_qty: variant.stock_qty,
      min_stock: variant.min_stock,
    })),
    low_stock_packaging: lowStockPackaging.map((material) => ({
      id: material.id,
      label: `${material.name} (${material.purchase_unit.name})`,
      stock_qty: material.stock_qty,
      min_stock: material.min_stock,
    })),
    bills: bills.map((bill) => ({
      id: bill.id,
      purchase_number: bill.purchase_number,
      supplier_name: bill.supplier.name,
      purchase_date: bill.purchase_date,
      due_date: bill.due_date,
      remaining_amount: bill.remaining_amount,
    })),
  });

  const previousDashboard = aggregateDashboard({
    period: {
      from: comparisonPeriod.from,
      to: comparisonPeriod.to,
      asOf: today,
    },
    sales: previousSales.map(toDashboardSaleRecord),
    refunds: previousRefunds,
    expenses: previousExpenses,
    write_offs: previousWriteOffs,
  });

  const kpis = dashboard.kpis;
  const previousKpis = previousDashboard.kpis;
  const kpiCards: KpiCard[] = [
    {
      label: "Total Penjualan",
      value: formatRupiah(Number(kpis.total_sales)),
      note: `${formatNumber(kpis.transaction_count)} transaksi aktif`,
      tone: "default",
      trend: calculateKpiTrend(kpis.total_sales, previousKpis.total_sales),
    },
    {
      label: "Pemasukan Bersih",
      value: formatRupiah(Number(kpis.net_revenue)),
      note: `Admin ${formatRupiah(Number(kpis.admin_fee))}`,
      tone: "info",
      trend: calculateKpiTrend(kpis.net_revenue, previousKpis.net_revenue),
    },
    {
      label: "Total HPP",
      value: formatRupiah(Number(kpis.total_cogs)),
      note: `Produk ${formatRupiah(Number(kpis.product_cogs))} · Kemasan ${formatRupiah(Number(kpis.packaging_cogs))}`,
      tone: "default",
      trend: calculateKpiTrend(kpis.total_cogs, previousKpis.total_cogs),
    },
    {
      label: "Laba Kotor",
      value: formatRupiah(Number(kpis.gross_profit)),
      note: "Pemasukan bersih dikurangi HPP",
      tone: kpis.gross_profit >= BigInt(0) ? "success" : "danger",
      trend: calculateKpiTrend(kpis.gross_profit, previousKpis.gross_profit, {
        negativeIsDown: true,
      }),
    },
    {
      label: "Biaya Operasional",
      value: formatRupiah(Number(kpis.operating_expenses)),
      note: "Pengeluaran aktif di luar HPP",
      tone: "warning",
      trend: calculateKpiTrend(
        kpis.operating_expenses,
        previousKpis.operating_expenses,
      ),
    },
    {
      label: "Laba Bersih",
      value: formatRupiah(Number(kpis.net_profit)),
      note:
        kpis.write_off_loss > BigInt(0)
          ? `Termasuk penghapusan ${formatRupiah(Number(kpis.write_off_loss))}`
          : "Setelah biaya operasional",
      tone: kpis.net_profit >= BigInt(0) ? "success" : "danger",
      trend: calculateKpiTrend(kpis.net_profit, previousKpis.net_profit, {
        negativeIsDown: true,
      }),
    },
    {
      label: "Total Nilai Aset Persediaan",
      value: formatRupiah(Number(kpis.total_asset_value)),
      note: `Produk ${formatRupiah(Number(kpis.product_asset_value))} · Kemasan ${formatRupiah(Number(kpis.packaging_asset_value))}`,
      tone: "default" as const,
    },
    {
      label: "Potongan Refund",
      value: formatRupiah(Number(kpis.refunds)),
      note: "Refund pelanggan sudah dibayar",
      tone: "danger" as const,
    },
  ];

  const trendPoints =
    granularity === "daily" ? dashboard.daily_trend : dashboard.monthly_trend;

  return (
    <>
      <PageHeading
        title="Dashboard Analitik"
        description="Pantau penjualan, HPP, laba, aset persediaan, stok menipis, dan tagihan supplier pada periode terpilih."
        actions={
          <>
            <Button
              render={<Link href="/sales/new" />}
              variant="default"
              className={primaryButtonClass}
            >
              <Plus className="size-4" />
              <span>Penjualan Baru</span>
            </Button>
            <Button
              render={<Link href="/purchases/new" />}
              variant="outline"
              className={secondaryButtonClass}
            >
              <Plus className="size-4" />
              <span>Pembelian PO</span>
            </Button>
            <Button
              render={<Link href="/expenses" />}
              variant="outline"
              className={secondaryButtonClass}
            >
              <Plus className="size-4" />
              <span>Biaya Operasional</span>
            </Button>
          </>
        }
      />

      <Panel
        title="Filter Periode"
        description={`Periode ${fromValue} s/d ${toValue} · tren ${granularity === "daily" ? "harian" : "bulanan"}`}
        className="card-filter-accent"
      >
        <DashboardFilter
          from={fromValue}
          to={toValue}
          granularity={granularity}
        />
      </Panel>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {kpiCards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            note={card.note}
            tone={card.tone}
            trend={card.trend ? <TrendBadge trend={card.trend} /> : undefined}
          />
        ))}
      </div>

      <div className="mt-6">
        <Panel
          title="Tren Penjualan vs Laba"
          description="Perbandingan total penjualan, laba kotor, dan laba bersih periode terpilih."
          className="card-saas"
        >
          <DashboardChart points={trendPoints} granularity={granularity} />
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
        <Panel
          title="Peringatan Stok Menipis"
          description="Produk dan kemasan dengan stok di bawah atau sama dengan batas minimum."
          className="card-saas"
        >
          <div className="mb-4 flex justify-end">
            <Button
              render={<Link href="/purchases/new" />}
              variant="outline"
              className={secondaryButtonClass}
            >
              <Plus className="size-4" />
              <span>Buat PO</span>
            </Button>
          </div>

          <h3 className="text-sm font-semibold text-foreground">Produk</h3>
          {dashboard.low_stock_products.length === 0 ? (
            <div className="mt-2">
              <EmptyState
                compact
                title="Semua stok produk aman"
                description="Tidak ada varian produk di bawah batas minimum."
              />
            </div>
          ) : (
            <ul className="mt-2 space-y-2">
              {dashboard.low_stock_products.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-foreground/40 bg-card px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-foreground">
                      Stok {formatNumber(item.stock_qty)} · Min. {formatNumber(item.min_stock)}
                    </p>
                  </div>
                  <Button
                    render={<Link href="/purchases/new" />}
                    variant="outline"
                    size="xs"
                    className="shrink-0"
                  >
                    Pesan
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <h3 className="mt-5 text-sm font-semibold text-foreground">Kemasan</h3>
          {dashboard.low_stock_packaging.length === 0 ? (
            <div className="mt-2">
              <EmptyState
                compact
                title="Semua stok kemasan aman"
                description="Tidak ada kemasan di bawah batas minimum."
              />
            </div>
          ) : (
            <ul className="mt-2 space-y-2">
              {dashboard.low_stock_packaging.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-foreground/40 bg-card px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-foreground">{item.label}</p>
                    <p className="text-xs text-foreground">
                      Stok {formatNumber(item.stock_qty)} · Min. {formatNumber(item.min_stock)}
                    </p>
                  </div>
                  <Button
                    render={<Link href="/purchases/new" />}
                    variant="outline"
                    size="xs"
                    className="shrink-0"
                  >
                    Pesan
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Tagihan Supplier"
          description={`${formatNumber(dashboard.overdue_bills.length)} jatuh tempo · ${formatNumber(dashboard.unpaid_bills.length)} belum lunas.`}
          className="card-saas"
        >
          {dashboard.unpaid_bills.length === 0 ? (
            <EmptyState
              compact
              title="Tidak ada tagihan belum lunas"
              description="Semua pembelian sudah lunas."
            />
          ) : (
            <ul className="space-y-2">
              {dashboard.unpaid_bills.map((bill) => (
                <li
                  key={bill.id}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words text-sm font-medium text-foreground">
                        {bill.purchase_number}
                      </p>
                      <p className="break-words text-xs text-muted-foreground">{bill.supplier_name}</p>
                    </div>
                    <StatusBadge
                      status={bill.is_overdue ? "Jatuh tempo" : "Belum lunas"}
                      tone={bill.is_overdue ? "danger" : "warning"}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-foreground">
                      {formatRupiah(Number(bill.remaining_amount))}
                    </p>
                    <Button
                      render={<Link href={`/purchases/${bill.id}`} />}
                      variant="outline"
                      size="xs"
                    >
                      <ChevronRight className="h-4 w-4" />
                      Lihat PO
                    </Button>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Jatuh tempo {bill.due_date ?? "tidak ditentukan"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="5 Transaksi Penjualan Terakhir"
          description={`Transaksi aktif pada periode ${fromValue} s/d ${toValue}.`}
          className="card-saas"
        >
          {dashboard.recent_sales.length === 0 ? (
            <EmptyState
              compact
              title="Belum ada transaksi"
              description="Catat penjualan baru untuk mengisi panel ini."
              action={
                  <Button
                    render={<Link href="/sales/new" />}
                    variant="outline"
                    className={secondaryButtonClass}
                  >
                    <Plus className="size-4" />
                    <span>Penjualan Baru</span>
                  </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {dashboard.recent_sales.map((sale) => (
                <li
                  key={sale.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-foreground">
                      {sale.transaction_number}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(sale.transaction_date).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
                    <StatusBadge status={sale.order_status} />
                    <p className="text-sm font-semibold text-foreground">
                      {formatRupiah(Number(sale.total_amount))}
                    </p>
                    <Button
                      render={<Link href={`/sales/${sale.id}`} />}
                      variant="outline"
                      size="xs"
                    >
                      <ChevronRight className="h-4 w-4" />
                      Detail
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Informasi Bisnis & Sesi Aktif" className="card-saas">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Nama bisnis</dt>
              <dd className="font-medium text-foreground">
                {settings?.business_name ?? "BizManage"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Alamat</dt>
              <dd className="text-foreground">{settings?.address ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Telepon</dt>
              <dd className="text-foreground">{settings?.phone ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Pengguna aktif</dt>
              <dd className="text-foreground">
                {user.username} · {user.role}
              </dd>
            </div>
          </dl>
        </Panel>
      </div>
    </>
  );
}
