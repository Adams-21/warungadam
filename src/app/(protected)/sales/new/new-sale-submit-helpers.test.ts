import { describe, expect, it } from "vitest";
import type { ActionState } from "@/lib/action-state";
import {
  resolveSaleDetailPath,
  shouldDisableSaleSubmit,
} from "./new-sale-submit-helpers";

const SALE_ID = "3f1c9a8e-5b7d-4a2c-9e11-8d6f0a2b4c77";

describe("Redirect Setelah Simpan Penjualan", () => {
  it("mengarahkan ke halaman detail bila simpan berhasil dan saleId tersedia", () => {
    const state: ActionState = {
      success: `Transaksi SA-001 berhasil dicatat.`,
      saleId: `  ${SALE_ID}  `,
    };

    expect(resolveSaleDetailPath(state)).toBe(`/sales/${SALE_ID}`);
  });

  it("tidak mengarahkan bila gagal, saleId kosong, atau hanya spasi", () => {
    expect(resolveSaleDetailPath({ error: "Gagal menyimpan" })).toBeNull();
    expect(resolveSaleDetailPath({ success: "Transaksi berhasil" })).toBeNull();
    expect(resolveSaleDetailPath({ success: "ok", saleId: "   " })).toBeNull();
  });
});

describe("State Tombol Simpan Penjualan", () => {
  it("menonaktifkan tombol saat menyimpan, mengalihkan, atau keranjang kosong", () => {
    expect(
      shouldDisableSaleSubmit({ pending: true, navigating: false, itemCount: 2 }),
    ).toBe(true);
    expect(
      shouldDisableSaleSubmit({ pending: false, navigating: true, itemCount: 2 }),
    ).toBe(true);
    expect(
      shouldDisableSaleSubmit({ pending: false, navigating: false, itemCount: 0 }),
    ).toBe(true);
  });

  it("mengaktifkan tombol bila tidak ada proses dan keranjang berisi item", () => {
    expect(
      shouldDisableSaleSubmit({ pending: false, navigating: false, itemCount: 1 }),
    ).toBe(false);
  });
});
