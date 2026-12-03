"use client";

import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import {
  ActionMessage,
  Input,
  Label,
  SubmitButton,
  primaryButtonClass,
} from "@/components/ui";
import { PaymentMethodSelector } from "@/components/shared/payment-method-selector";
import { validatePaymentMethodValue } from "@/components/shared/payment-method-helpers";
import { EMPTY_ACTION_STATE, type ActionState } from "@/lib/action-state";
import { formatRupiah } from "@/lib/format";
import {
  recordSupplierPaymentAction,
  voidSupplierPaymentAction,
} from "./actions";

export function SupplierPaymentForm({
  purchaseId,
  remainingAmount,
  today,
}: {
  purchaseId: string;
  remainingAmount: number;
  today: string;
}) {
  const [paymentMethod, setPaymentMethod] = useState("Tunai");
  const [state, formAction, pending] = useActionState(
    async (prevState: ActionState, formData: FormData): Promise<ActionState> => {
      const error = validatePaymentMethodValue(formData.get("payment_method"));
      if (error) return { error };
      return recordSupplierPaymentAction(prevState, formData);
    },
    EMPTY_ACTION_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="purchase_id" value={purchaseId} />
      <div>
        <Label htmlFor="payment_date" className="text-sm font-medium">
          Tanggal pembayaran
        </Label>
        <Input
          id="payment_date"
          name="payment_date"
          type="date"
          required
          defaultValue={today}
          className="mt-1 h-10 bg-card"
        />
      </div>
      <div>
        <Label htmlFor="payment_amount" className="text-sm font-medium">
          Nominal
        </Label>
        <Input
          id="payment_amount"
          name="amount"
          type="number"
          min="1"
          max={remainingAmount}
          step="1"
          required
          placeholder={String(remainingAmount)}
          className="mt-1 h-10 bg-card"
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Maksimal {formatRupiah(remainingAmount)}
        </p>
      </div>
      <PaymentMethodSelector
        id="payment_method"
        defaultValue={paymentMethod}
        onValueChange={setPaymentMethod}
      />
      <ActionMessage state={state} />
      <SubmitButton
        pending={pending}
        disabled={Boolean(validatePaymentMethodValue(paymentMethod))}
        className={primaryButtonClass}
      >
        <Check className="size-4" />
        <span>Simpan Pembayaran</span>
      </SubmitButton>
    </form>
  );
}

export function VoidSupplierPaymentForm({
  purchaseId,
  paymentId,
}: {
  purchaseId: string;
  paymentId: string;
}) {
  const [state, formAction, pending] = useActionState(
    voidSupplierPaymentAction,
    EMPTY_ACTION_STATE,
  );

  return (
    <form action={formAction} className="mt-2 space-y-2">
      <input type="hidden" name="purchase_id" value={purchaseId} />
      <input type="hidden" name="payment_id" value={paymentId} />
      <Input
        name="void_reason"
        required
        maxLength={500}
        placeholder="Alasan pembatalan pembayaran"
        className="h-8 bg-card"
      />
      <SubmitButton pending={pending} variant="destructive" size="sm">
        Batalkan Pembayaran
      </SubmitButton>
      <ActionMessage state={state} />
    </form>
  );
}
