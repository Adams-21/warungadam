export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info";

export const statusToneClasses: Record<StatusTone, string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  danger: "border-red-200 bg-red-50 text-red-700",
  neutral: "border-border bg-muted text-muted-foreground",
  info: "border-blue-200 bg-blue-50 text-blue-700",
};

export function resolveStatusTone(status: string): StatusTone {
  const value = status.toUpperCase().replace(/[\s-]+/g, "_");
  if (
    /PARTIAL|LOW_STOCK|SEBAGIAN|DITERIMA_SEBAGIAN|MENUNGGU|DALAM_PROSES|BELUM_DAPAT_DIPASTIKAN|MENIPIS|SEDIKIT|BELUM_DIBAYAR|TIDAK_DICAIRKAN/.test(
      value,
    )
  ) {
    return "warning";
  }
  if (
    /PAID|COMPLETED|ACTIVE|LUNAS|DIBAYAR|SELESAI|DITERIMA_SELURUHNYA|SUDAH_CAIR|DANA_DIKEMBALIKAN|DISETUJUI|AKTIF|TERSEDIA/.test(
      value,
    )
  ) {
    return "success";
  }
  if (
    /UNPAID|VOID|EXPIRED|DIBATALKAN|DITOLAK|BATAL|HABIS|KEDALUWARSA/.test(value)
  ) {
    return "danger";
  }
  if (/BARU|DRAF|BELUM_CAIR|BELUM_DIPROSES|BELUM_DIAJUKAN/.test(value)) {
    return "neutral";
  }
  return "info";
}
