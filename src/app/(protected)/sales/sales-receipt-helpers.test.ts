import { describe, expect, it } from "vitest";
import {
  additionalFeeLabel,
  receiptPaymentStatusLabel,
  receiptRemainingAmount,
} from "./sales-receipt-helpers";

describe("Label Biaya Tambahan pada Nota Penjualan", () => {
  it("menampilkan keterangan spesifik saat keterangan diisi", () => {
    expect(additionalFeeLabel("Ongkir")).toBe("Biaya tambahan (Ongkir)");
    expect(additionalFeeLabel("  Packing ekstra  ")).toBe(
      "Biaya tambahan (Packing ekstra)",
    );
    expect(additionalFeeLabel("Biaya layanan")).toBe(
      "Biaya tambahan (Biaya layanan)",
    );
  });

  it("memakai label dasar saat keterangan kosong atau tidak ada", () => {
    expect(additionalFeeLabel("")).toBe("Biaya tambahan");
    expect(additionalFeeLabel("   ")).toBe("Biaya tambahan");
    expect(additionalFeeLabel(null)).toBe("Biaya tambahan");
    expect(additionalFeeLabel(undefined)).toBe("Biaya tambahan");
  });
});

describe("Status dan Sisa Tagihan pada Nota Penjualan", () => {
  it("menampilkan status pembayaran struk dengan tegas", () => {
    expect(receiptPaymentStatusLabel("Dibayar")).toBe("LUNAS");
    expect(receiptPaymentStatusLabel("Belum_dibayar")).toBe("BELUM LUNAS");
    expect(receiptPaymentStatusLabel("Dikembalikan")).toBe("BELUM LUNAS");
  });

  it("menghitung sisa tagihan tanpa nilai negatif", () => {
    expect(receiptRemainingAmount(100000, 40000)).toBe(60000);
    expect(receiptRemainingAmount(100000, 100000)).toBe(0);
    expect(receiptRemainingAmount(100000, 120000)).toBe(0);
  });
});
