import { describe, expect, it } from "vitest";
import { resolveStatusTone, statusToneClasses } from "./status-tones";

describe("Tone Status Pill", () => {
  it("memetakan status positif ke tone hijau", () => {
    expect(resolveStatusTone("Lunas")).toBe("success");
    expect(resolveStatusTone("Sudah_cair")).toBe("success");
    expect(resolveStatusTone("Diterima seluruhnya")).toBe("success");
    expect(resolveStatusTone("Tersedia")).toBe("success");
    expect(statusToneClasses.success).toContain("bg-emerald-50");
  });

  it("memetakan status menunggu dan peringatan ke tone kuning", () => {
    expect(resolveStatusTone("Belum_dibayar")).toBe("warning");
    expect(resolveStatusTone("Tidak_dicairkan")).toBe("warning");
    expect(resolveStatusTone("Sebagian_cair")).toBe("warning");
    expect(resolveStatusTone("Stok menipis")).toBe("warning");
    expect(statusToneClasses.warning).toContain("bg-amber-50");
  });

  it("memetakan status batal dan habis ke tone merah", () => {
    expect(resolveStatusTone("Void")).toBe("danger");
    expect(resolveStatusTone("Dibatalkan")).toBe("danger");
    expect(resolveStatusTone("Habis")).toBe("danger");
    expect(statusToneClasses.danger).toContain("bg-red-50");
  });

  it("menggunakan tone netral untuk status baru dan fallback untuk status lain", () => {
    expect(resolveStatusTone("Baru")).toBe("neutral");
    expect(resolveStatusTone("Belum_cair")).toBe("neutral");
    expect(resolveStatusTone("Keadaan khusus")).toBe("info");
  });
});
