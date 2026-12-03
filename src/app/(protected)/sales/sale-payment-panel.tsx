"use client";

import { useActionState, useState } from "react";
import { BadgeCheck, CheckCircle2 } from "lucide-react";
import {
  ActionMessage,
  SubmitButton,
  quickActionButtonClass,
} from "@/components/ui";
import { PaymentMethodSelector } from "@/components/shared/payment-method-selector";
import {
  formatPaymentMethod,
  parsePaymentMethod,
  validatePaymentMethodValue,
} from "@/components/shared/payment-method-helpers";
import { EMPTY_ACTION_STATE, type ActionState } from "@/lib/action-state";
import { markSalePaidAction, markSaleSettledAction } from "./actions";
import { VoidSaleButton } from "./void-sale-button";

export function SalePaymentPanel({
  saleId,
  orderStatus,
  paymentStatus,
  paymentMethod,
  settlementStatus,
  isStockDeducted,
}: {
  saleId: string;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string | null;
  settlementStatus: string;
  isStockDeducted: boolean;
}) {
  const [selectedMethod, setSelectedMethod] = useState(() =>
    formatPaymentMethod(parsePaymentMethod(paymentMethod ?? "Tunai")),
  );
  const [paidState, paidAction, paidPending] = useActionState(
    async (prevState: ActionState, formData: FormData): Promise<ActionState> => {
      const error = validatePaymentMethodValue(formData.get("payment_method"));
      if (error) return { error };
      return markSalePaidAction(prevState, formData);
    },
    EMPTY_ACTION_STATE,
  );
  const [settledState, settledAction, settledPending] = useActionState(
    markSaleSettledAction,
    EMPTY_ACTION_STATE,
  );

  const canMarkPaid =
    orderStatus !== "Dibatalkan" && paymentStatus === "Belum_dibayar";
  const canMarkSettled =
    orderStatus !== "Dibatalkan" &&
    (settlementStatus === "Belum_cair" ||
      settlementStatus === "Sebagian_cair");
  const canVoid = orderStatus === "Selesai" && isStockDeducted;
  const methodError = validatePaymentMethodValue(selectedMethod);

  if (!canMarkPaid && !canMarkSettled && !canVoid) {
    return (
      <p className="rounded-xl border border-border bg-muted p-3 text-sm text-muted-foreground">
        Tidak ada pembaruan status yang tersedia untuk transaksi ini.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {canMarkPaid ? (
        <form action={paidAction} className="space-y-2">
          <input type="hidden" name="id" value={saleId} />
          <PaymentMethodSelector
            id={`paid-method-${saleId}`}
            label="Metode pembayaran untuk pelunasan"
            defaultValue={selectedMethod}
            onValueChange={setSelectedMethod}
          />
          <SubmitButton
            pending={paidPending}
            disabled={Boolean(methodError)}
            variant="outline"
            size="sm"
            className={quickActionButtonClass}
          >
            <CheckCircle2 className="size-4" />
            <span>Tandai Sudah Dibayar (Lunas)</span>
          </SubmitButton>
          <ActionMessage state={paidState} />
        </form>
      ) : null}

      {canMarkSettled ? (
        <form action={settledAction} className="space-y-2">
          <input type="hidden" name="id" value={saleId} />
          <SubmitButton
            pending={settledPending}
            variant="outline"
            size="sm"
            className={quickActionButtonClass}
          >
            <BadgeCheck className="size-4" />
            <span>Tandai Sudah Dicairkan</span>
          </SubmitButton>
          <ActionMessage state={settledState} />
        </form>
      ) : null}

      {canVoid ? <VoidSaleButton saleId={saleId} compact /> : null}
    </div>
  );
}
