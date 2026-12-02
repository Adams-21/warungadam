import { describe, expect, it } from "vitest";
import {
  accountSettingsNavigation,
  isActiveNavigation,
  navigationGroups,
  resolveCurrentPageTitle,
} from "./navigation-rules";

describe("Aturan Navigasi Shell", () => {
  it("menandai dashboard hanya pada rute yang persis sama", () => {
    expect(isActiveNavigation("/dashboard", "/dashboard")).toBe(true);
    expect(isActiveNavigation("/dashboard/detail", "/dashboard")).toBe(false);
  });

  it("menandai rute induk dan turunannya sebagai aktif", () => {
    expect(isActiveNavigation("/sales", "/sales")).toBe(true);
    expect(isActiveNavigation("/sales/new", "/sales")).toBe(true);
    expect(isActiveNavigation("/sales/abc", "/sales")).toBe(true);
  });

  it("tidak menandai rute yang hanya mirip prefiks", () => {
    expect(isActiveNavigation("/sales-report", "/sales")).toBe(false);
    expect(isActiveNavigation("/master/product", "/master/products")).toBe(false);
    expect(isActiveNavigation("/purchases", "/sales")).toBe(false);
  });

  it("mengambil judul halaman dari grup navigasi yang aktif", () => {
    expect(resolveCurrentPageTitle("/sales/new")).toBe("Kasir / Penjualan");
    expect(resolveCurrentPageTitle("/master/products/varian")).toBe(
      "Produk & Varian",
    );
    expect(resolveCurrentPageTitle("/master/settings")).toBe(
      "Pengaturan Bisnis",
    );
  });

  it("mengambil judul Pengaturan untuk rute akun", () => {
    expect(resolveCurrentPageTitle("/settings")).toBe("Pengaturan");
    expect(isActiveNavigation("/settings", accountSettingsNavigation.href)).toBe(
      true,
    );
  });

  it("tidak mencampuradukkan Pengaturan akun dan Pengaturan Bisnis", () => {
    expect(isActiveNavigation("/master/settings", "/settings")).toBe(false);
    expect(isActiveNavigation("/settings", "/master/settings")).toBe(false);
    expect(resolveCurrentPageTitle("/settings-bisnis")).toBe("BizManage");
  });

  it("memakai judul cadangan untuk rute di luar navigasi", () => {
    expect(resolveCurrentPageTitle("/change-password")).toBe("BizManage");
  });

  it("memuat seluruh rute utama yang dipakai sidebar", () => {
    const hrefs = navigationGroups.flatMap((group) =>
      group.items.map((item) => item.href),
    );
    expect(hrefs).toContain("/dashboard");
    expect(hrefs).toContain("/sales");
    expect(hrefs).toContain("/purchases");
    expect(hrefs).toContain("/master/products");
  });
});
