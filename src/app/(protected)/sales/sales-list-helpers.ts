import type { SaleListItemView } from "./types";

export type SalesListRow = {
  id: string;
  transaction_number: string;
  transaction_date: Date;
  sales_channel: { name: string } | null;
  external_order_number: string | null;
  package_size: { name: string } | null;
  total_amount: bigint | null;
  order_status: string;
  payment_status: string;
  settlement_status: string;
  is_stock_deducted: boolean;
  items: readonly { total_hpp_fifo: bigint | null }[];
  packaging_usages: readonly {
    calculated_hpp: bigint | null;
    adjusted_hpp: bigint | null;
  }[];
  _count?: { items?: number | null } | null;
};

export type SalesChannelOption = {
  id: string;
  name: string;
};

export const ALL_SALES_CHANNEL_OPTION: SalesChannelOption = {
  id: "",
  name: "Semua kanal",
};

export type SalesListSummary = {
  views: SaleListItemView[];
  count: number;
  totalRevenue: bigint;
  totalProductCogs: bigint;
  totalPackagingCogs: bigint;
  totalCogs: bigint;
  grossProfit: bigint;
};

export function sumProductCogs(
  items: readonly { total_hpp_fifo: bigint | null }[] | null | undefined,
): bigint {
  return (items ?? []).reduce(
    (sum, item) => sum + (item.total_hpp_fifo ?? BigInt(0)),
    BigInt(0),
  );
}

export function packagingCogsOf(
  usages:
    | readonly { calculated_hpp: bigint | null; adjusted_hpp: bigint | null }[]
    | null
    | undefined,
): bigint {
  return (usages ?? []).reduce(
    (sum, usage) =>
      sum + (usage.adjusted_hpp ?? usage.calculated_hpp ?? BigInt(0)),
    BigInt(0),
  );
}

export function buildSalesListItemView(
  sale: SalesListRow,
  productCogs = sumProductCogs(sale.items),
  packagingCogs = packagingCogsOf(sale.packaging_usages),
): SaleListItemView {
  const totalAmount = sale.total_amount ?? BigInt(0);
  const saleTotalCogs = productCogs + packagingCogs;

  return {
    id: sale.id,
    transaction_number: sale.transaction_number,
    transaction_date: new Date(sale.transaction_date).toISOString(),
    channel_name: sale.sales_channel?.name ?? "-",
    external_order_number: sale.external_order_number ?? "",
    package_size_name: sale.package_size?.name ?? "",
    total_amount: Number(totalAmount),
    product_cogs: Number(productCogs),
    packaging_cogs: Number(packagingCogs),
    total_cogs: Number(saleTotalCogs),
    gross_profit: Number(totalAmount - saleTotalCogs),
    order_status: sale.order_status,
    payment_status: sale.payment_status,
    settlement_status: sale.settlement_status,
    is_stock_deducted: sale.is_stock_deducted,
    item_count: sale._count?.items ?? 0,
  };
}

export function buildSalesListItemViews(
  rows: readonly SalesListRow[] | null | undefined,
): SaleListItemView[] {
  return (rows ?? []).map((sale) => buildSalesListItemView(sale));
}

export function aggregateSalesList(
  rows: readonly SalesListRow[] | null | undefined,
): SalesListSummary {
  const summary = (rows ?? []).reduce<SalesListSummary>(
    (acc, sale) => {
      const productCogs = sumProductCogs(sale.items);
      const packagingCogs = packagingCogsOf(sale.packaging_usages);

      return {
        ...acc,
        views: [...acc.views, buildSalesListItemView(sale, productCogs, packagingCogs)],
        count: acc.count + 1,
        totalRevenue: acc.totalRevenue + (sale.total_amount ?? BigInt(0)),
        totalProductCogs: acc.totalProductCogs + productCogs,
        totalPackagingCogs: acc.totalPackagingCogs + packagingCogs,
      };
    },
    {
      views: [],
      count: 0,
      totalRevenue: BigInt(0),
      totalProductCogs: BigInt(0),
      totalPackagingCogs: BigInt(0),
      totalCogs: BigInt(0),
      grossProfit: BigInt(0),
    },
  );

  const totalCogs = summary.totalProductCogs + summary.totalPackagingCogs;
  return {
    ...summary,
    totalCogs,
    grossProfit: summary.totalRevenue - totalCogs,
  };
}

export function buildSalesChannelOptions(
  channels: readonly SalesChannelOption[] | null | undefined,
): SalesChannelOption[] {
  return [
    ALL_SALES_CHANNEL_OPTION,
    ...(channels ?? []).flatMap((channel) =>
      channel?.id ? [{ id: channel.id, name: channel.name ?? "" }] : [],
    ),
  ];
}
