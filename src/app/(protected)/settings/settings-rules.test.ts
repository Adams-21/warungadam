import { describe, expect, it } from "vitest";
import { resolveAccountRoleLabel } from "./settings-rules";

describe("Aturan Peran Akun", () => {
  it("memformat peran baku menjadi label yang mudah dibaca", () => {
    expect(resolveAccountRoleLabel("PENGELOLA")).toBe("Pengelola");
    expect(resolveAccountRoleLabel("admin")).toBe("Admin");
  });

  it("memisahkan kata dan menormalkan huruf", () => {
    expect(resolveAccountRoleLabel("STAFF_ADMIN")).toBe("Staff Admin");
    expect(resolveAccountRoleLabel("  kasir utama  ")).toBe("Kasir Utama");
  });

  it("memakai tanda pengganti untuk peran kosong", () => {
    expect(resolveAccountRoleLabel("")).toBe("-");
    expect(resolveAccountRoleLabel("   ")).toBe("-");
  });
});
