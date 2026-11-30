import { describe, expect, it } from "vitest";
import {
  BANK_PROVIDERS,
  EWALLET_PROVIDERS,
  OTHER_PROVIDER,
  formatPaymentMethod,
  isValidPaymentMethodValue,
  parsePaymentMethod,
  paymentMethodSchema,
  resolvePaymentMethodLabel,
  validatePaymentMethodValue,
} from "./payment-method-helpers";

describe("Format Metode Pembayaran Spesifik", () => {
  it("memformat kategori tanpa sub-pilihan menjadi nilai utuh", () => {
    expect(
      formatPaymentMethod({
        category: "Tunai",
        provider: "",
        customProvider: "",
      }),
    ).toBe("Tunai");
    expect(
      formatPaymentMethod({
        category: "QRIS",
        provider: "",
        customProvider: "",
      }),
    ).toBe("QRIS");
  });

  it("memformat bank dan e-wallet dengan pemisah konsisten", () => {
    expect(
      formatPaymentMethod({
        category: "Transfer Bank",
        provider: "BCA",
        customProvider: "",
      }),
    ).toBe("Transfer Bank - BCA");
    expect(
      formatPaymentMethod({
        category: "E-Wallet",
        provider: "GoPay",
        customProvider: "",
      }),
    ).toBe("E-Wallet - GoPay");
    expect(BANK_PROVIDERS).toContain("Bank Jago");
    expect(BANK_PROVIDERS).toContain("SeaBank");
    expect(EWALLET_PROVIDERS).toContain("ShopeePay");
  });

  it("memakai nama buatan pengguna untuk pilihan Lainnya", () => {
    expect(
      formatPaymentMethod({
        category: "Transfer Bank",
        provider: OTHER_PROVIDER,
        customProvider: "  CIMB Niaga  ",
      }),
    ).toBe("Transfer Bank - CIMB Niaga");
    expect(
      formatPaymentMethod({
        category: "E-Wallet",
        provider: OTHER_PROVIDER,
        customProvider: "LinkAja",
      }),
    ).toBe("E-Wallet - LinkAja");
  });

  it("mengembalikan nilai lama apa adanya bila tidak ada kategori baru", () => {
    expect(
      formatPaymentMethod({
        category: "",
        provider: "",
        customProvider: "",
        legacyValue: "E-Wallet (GoPay / OVO / DANA)",
      }),
    ).toBe("E-Wallet (GoPay / OVO / DANA)");
    expect(
      formatPaymentMethod({ category: "", provider: "", customProvider: "" }),
    ).toBe("");
  });
});

describe("Parsing Metode Pembayaran Tersimpan", () => {
  it("memecah nilai spesifik menjadi kategori dan penyedia", () => {
    expect(parsePaymentMethod("Transfer Bank - BRI")).toMatchObject({
      category: "Transfer Bank",
      provider: "BRI",
      customProvider: "",
      legacyValue: null,
    });
    expect(parsePaymentMethod("E-Wallet - DANA")).toMatchObject({
      category: "E-Wallet",
      provider: "DANA",
      customProvider: "",
    });
    expect(parsePaymentMethod("Tunai")).toMatchObject({
      category: "Tunai",
      provider: "",
    });
    expect(parsePaymentMethod("QRIS")).toMatchObject({
      category: "QRIS",
      provider: "",
    });
  });

  it("mempertahankan penyedia kustom dan menandai nilai lama", () => {
    expect(parsePaymentMethod("Transfer Bank - CIMB Niaga")).toMatchObject({
      category: "Transfer Bank",
      provider: OTHER_PROVIDER,
      customProvider: "CIMB Niaga",
    });
    expect(
      parsePaymentMethod("Transfer Bank (BCA / BRI / Mandiri)"),
    ).toMatchObject({ category: "", legacyValue: "Transfer Bank (BCA / BRI / Mandiri)" });
    expect(parsePaymentMethod("Saldo Marketplace")).toMatchObject({
      category: "",
      legacyValue: "Saldo Marketplace",
    });
    expect(parsePaymentMethod(null)).toMatchObject({
      category: "",
      legacyValue: null,
    });
  });
});

describe("Validasi Metode Pembayaran", () => {
  it("menerima nilai spesifik termasuk penyedia kustom", () => {
    expect(validatePaymentMethodValue("Tunai")).toBeNull();
    expect(validatePaymentMethodValue("QRIS")).toBeNull();
    expect(validatePaymentMethodValue("Transfer Bank - BCA")).toBeNull();
    expect(validatePaymentMethodValue("E-Wallet - GoPay")).toBeNull();
    expect(validatePaymentMethodValue("Transfer Bank - Bank Syariah")).toBeNull();
    expect(isValidPaymentMethodValue("E-Wallet - OVO")).toBe(true);
    expect(paymentMethodSchema.safeParse("Transfer Bank - BNI").success).toBe(
      true,
    );
  });

  it("menolak kategori tanpa penyedia, placeholder, dan nilai lama", () => {
    expect(validatePaymentMethodValue("Transfer Bank")).toContain("bank");
    expect(validatePaymentMethodValue("E-Wallet")).toContain("e-wallet");
    expect(validatePaymentMethodValue("Transfer Bank - Lainnya")).toContain(
      "bank",
    );
    expect(validatePaymentMethodValue("E-Wallet - Lainnya")).toContain(
      "e-wallet",
    );
    expect(validatePaymentMethodValue("E-Wallet (GoPay / OVO / DANA)")).toBe(
      "Metode pembayaran tidak valid.",
    );
    expect(validatePaymentMethodValue("")).toContain("wajib");
    expect(validatePaymentMethodValue(null)).toContain("wajib");
    expect(
      validatePaymentMethodValue(`Transfer Bank - ${"a".repeat(51)}`),
    ).toContain("terlalu panjang");
    expect(isValidPaymentMethodValue("Transfer Bank")).toBe(false);
    expect(paymentMethodSchema.safeParse("Transfer Bank").success).toBe(false);
  });

  it("menampilkan label lama dengan aman", () => {
    expect(resolvePaymentMethodLabel("Saldo Marketplace")).toBe(
      "Saldo Marketplace",
    );
    expect(resolvePaymentMethodLabel("  Transfer Bank - BCA  ")).toBe(
      "Transfer Bank - BCA",
    );
    expect(resolvePaymentMethodLabel(null)).toBe("-");
  });
});
