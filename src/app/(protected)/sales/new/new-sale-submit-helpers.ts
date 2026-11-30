import type { ActionState } from "@/lib/action-state";

export function resolveSaleDetailPath(state: ActionState): string | null {
  if (!state.success || !state.saleId) return null;

  const saleId = state.saleId.trim();
  if (!saleId) return null;

  return `/sales/${saleId}`;
}

export function shouldDisableSaleSubmit(input: {
  pending: boolean;
  navigating: boolean;
  itemCount: number;
}): boolean {
  return input.pending || input.navigating || input.itemCount === 0;
}
