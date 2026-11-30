export function additionalFeeLabel(note: string | null | undefined): string {
  const detail = note?.trim();
  return detail ? `Biaya tambahan (${detail})` : "Biaya tambahan";
}

export function receiptPaymentStatusLabel(paymentStatus: string): string {
  return paymentStatus === "Dibayar" ? "LUNAS" : "BELUM LUNAS";
}

export function receiptRemainingAmount(total: number, paid: number): number {
  return Math.max(total - paid, 0);
}
