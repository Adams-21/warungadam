"use client";

import { useState } from "react";
import { SelectField } from "@/components/select-field";
import { Input, Label } from "@/components/ui";
import {
  BANK_PROVIDERS,
  EWALLET_PROVIDERS,
  OTHER_PROVIDER,
  PAYMENT_METHOD_CATEGORIES,
  formatPaymentMethod,
  parsePaymentMethod,
  validatePaymentMethodValue,
  type PaymentMethodCategory,
  type PaymentMethodSelection,
} from "./payment-method-helpers";

export function PaymentMethodSelector({
  name = "payment_method",
  id = "payment_method",
  label = "Metode Pembayaran",
  defaultValue = "",
  className = "mt-1 h-10 w-full min-w-0 bg-card",
  disabled = false,
  onValueChange,
}: {
  name?: string;
  id?: string;
  label?: string;
  defaultValue?: string | null;
  className?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
}) {
  const initial = parsePaymentMethod(defaultValue);
  const [category, setCategory] = useState<PaymentMethodCategory | "">(
    initial.category,
  );
  const [provider, setProvider] = useState(initial.provider);
  const [customProvider, setCustomProvider] = useState(initial.customProvider);
  const [legacyValue, setLegacyValue] = useState(initial.legacyValue);

  const selection: PaymentMethodSelection = {
    category,
    provider,
    customProvider,
    legacyValue,
  };
  const value = formatPaymentMethod(selection);
  const error = validatePaymentMethodValue(value);
  const needsProvider =
    category === "Transfer Bank" || category === "E-Wallet";
  const providers =
    category === "Transfer Bank" ? BANK_PROVIDERS : EWALLET_PROVIDERS;

  function emit(next: PaymentMethodSelection) {
    onValueChange?.(formatPaymentMethod(next));
  }

  return (
    <div className="min-w-0 space-y-2">
      {label ? (
        <Label htmlFor={`${id}-category`} className="text-sm font-medium">
          {label}
        </Label>
      ) : null}
      <input type="hidden" name={name} value={value} />
      <SelectField
        id={`${id}-category`}
        defaultValue={category}
        disabled={disabled}
        className={className}
        placeholder="Pilih metode pembayaran"
        onValueChange={(next) => {
          const nextCategory = next as PaymentMethodCategory | "";
          setCategory(nextCategory);
          setProvider("");
          setCustomProvider("");
          setLegacyValue(null);
          emit({
            category: nextCategory,
            provider: "",
            customProvider: "",
            legacyValue: null,
          });
        }}
      >
        {PAYMENT_METHOD_CATEGORIES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </SelectField>

      {legacyValue && !category ? (
        <p className="text-xs text-muted-foreground">
          Metode tersimpan: {legacyValue}. Pilih metode baru untuk menyimpan.
        </p>
      ) : null}

      {needsProvider ? (
        <div>
          <Label htmlFor={`${id}-provider`} className="text-xs font-medium">
            {category === "Transfer Bank" ? "Bank" : "E-Wallet"}
          </Label>
          <SelectField
            key={category}
            id={`${id}-provider`}
            defaultValue={provider}
            disabled={disabled}
            className={className}
            placeholder={
              category === "Transfer Bank" ? "Pilih bank" : "Pilih e-wallet"
            }
            onValueChange={(next) => {
              setProvider(next);
              setCustomProvider("");
              emit({ category, provider: next, customProvider: "" });
            }}
          >
            {providers.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
            <option value={OTHER_PROVIDER}>{OTHER_PROVIDER}</option>
          </SelectField>
          {provider === OTHER_PROVIDER ? (
            <div className="mt-2">
              <Label htmlFor={`${id}-custom`} className="text-xs font-medium">
                Nama {category === "Transfer Bank" ? "bank" : "e-wallet"}
              </Label>
              <Input
                id={`${id}-custom`}
                value={customProvider}
                maxLength={50}
                disabled={disabled}
                aria-invalid={Boolean(error)}
                placeholder={
                  category === "Transfer Bank"
                    ? "Contoh: CIMB Niaga"
                    : "Contoh: LinkAja"
                }
                className="mt-1 h-10 w-full min-w-0 bg-card"
                onChange={(event) => {
                  const next = event.target.value;
                  setCustomProvider(next);
                  emit({ category, provider, customProvider: next });
                }}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
