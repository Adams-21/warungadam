export const navigationGroups = [
  {
    label: "Utama",
    items: [{ label: "Dashboard", href: "/dashboard" }],
  },
  {
    label: "Operasional",
    items: [
      { label: "Kasir / Penjualan", href: "/sales" },
      { label: "Pembelian", href: "/purchases" },
      { label: "Stok & Penyesuaian", href: "/inventory" },
    ],
  },
  {
    label: "Retur & Pengeluaran",
    items: [
      { label: "Retur Pelanggan", href: "/customer-returns" },
      { label: "Retur Supplier", href: "/supplier-returns" },
      { label: "Pengeluaran", href: "/expenses" },
    ],
  },
  {
    label: "Master Data",
    items: [
      { label: "Produk & Varian", href: "/master/products" },
      { label: "Kemasan & Ukuran Paket", href: "/master/packaging" },
      { label: "Supplier", href: "/master/suppliers" },
      { label: "Pengaturan Bisnis", href: "/settings" },
    ],
  },
] as const;

type NavigationHref = (typeof navigationGroups)[number]["items"][number]["href"];

export function isActiveNavigation(
  pathname: string,
  href: NavigationHref,
): boolean {
  if (href === "/dashboard") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function resolveCurrentPageTitle(pathname: string): string {
  for (const group of navigationGroups) {
    for (const item of group.items) {
      if (isActiveNavigation(pathname, item.href)) {
        return item.label;
      }
    }
  }

  return "BizManage";
}
