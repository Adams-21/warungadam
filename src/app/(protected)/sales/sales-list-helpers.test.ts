import { describe, expect, it } from "vitest";
import {
  aggregateSalesList,
  buildSalesChannelOptions,
  buildSalesListItemViews,
  packagingCogsOf,
  sumProductCogs,
  type SalesListRow,
} from "./sales-list-helpers";

function saleRow(overrides: Partial<SalesListRow> = {}): SalesListRow {
  return {
    id: "sale-1",
    transaction_number: "INV/001",
    transaction_date: new Date("2026-03-01T10:00:00.000Z"),
    sales_channel: { name: "Toko Offline" },
    external_order_number: "EXT-001",
    package_size: { name: "Paket Kecil" },
    total_amount: BigInt(150000),
    order_status: "Selesai",
    payment_status: "Dibayar",
    settlement_status: "Belum_cair",
    is_stock_deducted: true,
    items: [{ total_hpp_fifo: BigInt(90000) }],
    packaging_usages: [
      { calculated_hpp: BigInt(5000), adjusted_hpp: BigInt(6000) },
    ],
    _count: { items: 2 },
    ...overrides,
  };
}

describe("Ringkasan daftar penjualan dengan array kosong", () => {
  it("mengembalikan nol dan daftar kosong ketika tidak ada transaksi", () => {
    const summary = aggregateSalesList([]);

    expect(summary.views).toEqual([]);
    expect(summary.count).toBe(0);
    expect(summary.totalRevenue).toBe(BigInt(0));
    expect(summary.totalProductCogs).toBe(BigInt(0));
    expect(summary.totalPackagingCogs).toBe(BigInt(0));
    expect(summary.totalCogs).toBe(BigInt(0));
    expect(summary.grossProfit).toBe(BigInt(0));
  });

  it("aman terhadap input null atau undefined", () => {
    expect(aggregateSalesList(null).count).toBe(0);
    expect(aggregateSalesList(undefined).views).toEqual([]);
    expect(buildSalesListItemViews([])).toEqual([]);
    expect(buildSalesListItemViews(null)).toEqual([]);
  });

  it("menjumlahkan HPP tanpa initial value yang hilang", () => {
    expect(sumProductCogs([])).toBe(BigInt(0));
    expect(packagingCogsOf([])).toBe(BigInt(0));
    expect(sumProductCogs([{ total_hpp_fifo: null }])).toBe(BigInt(0));
    expect(
      packagingCogsOf([{ calculated_hpp: BigInt(3000), adjusted_hpp: null }]),
    ).toBe(BigInt(3000));
    expect(
      packagingCogsOf([{ calculated_hpp: null, adjusted_hpp: null }]),
    ).toBe(BigInt(0));
  });

  it("memakai fallback 0 pada agregasi Prisma yang null", () => {
    const [view] = buildSalesListItemViews([
      saleRow({
        sales_channel: null,
        package_size: null,
        total_amount: null,
        items: [],
        packaging_usages: [],
        _count: null,
      }),
    ]);

    expect(view).toMatchObject({
      channel_name: "-",
      package_size_name: "",
      total_amount: 0,
      product_cogs: 0,
      packaging_cogs: 0,
      total_cogs: 0,
      gross_profit: 0,
      item_count: 0,
    });
  });
});

describe("Ringkasan daftar penjualan dengan data", () => {
  it("tetap menghitung omzet, HPP, dan laba kotor dengan benar", () => {
    const summary = aggregateSalesList([
      saleRow(),
      saleRow({
        id: "sale-2",
        transaction_number: "INV/002",
        total_amount: BigInt(50000),
        items: [{ total_hpp_fifo: BigInt(20000) }],
        packaging_usages: [
          { calculated_hpp: BigInt(4000), adjusted_hpp: null },
        ],
        _count: { items: 1 },
      }),
    ]);

    expect(summary.count).toBe(2);
    expect(summary.views).toHaveLength(2);
    expect(summary.totalRevenue).toBe(BigInt(200000));
    expect(summary.totalProductCogs).toBe(BigInt(110000));
    expect(summary.totalPackagingCogs).toBe(BigInt(10000));
    expect(summary.totalCogs).toBe(BigInt(120000));
    expect(summary.grossProfit).toBe(BigInt(80000));
    expect(summary.views[1]?.item_count).toBe(1);
    expect(summary.views[1]?.packaging_cogs).toBe(4000);
  });
});

describe("Opsi filter kanal penjualan", () => {
  it("menyisipkan opsi Semua kanal meskipun daftar kanal kosong", () => {
    expect(buildSalesChannelOptions([])).toEqual([{ id: "", name: "Semua kanal" }]);
    expect(buildSalesChannelOptions(null)).toEqual([
      { id: "", name: "Semua kanal" },
    ]);
    expect(buildSalesChannelOptions(undefined)).toEqual([
      { id: "", name: "Semua kanal" },
    ]);
  });

  it("menampilkan kanal yang tersedia dan mengabaikan entri tanpa id", () => {
    expect(
      buildSalesChannelOptions([
        { id: "offline", name: "Toko Offline" },
        { id: "", name: "Kanal tanpa id" },
      ]),
    ).toEqual([
      { id: "", name: "Semua kanal" },
      { id: "offline", name: "Toko Offline" },
    ]);
  });
});
