import { z } from "zod";

export const PAYMENT_METHOD_CATEGORIES = [
  "Tunai",
  "Transfer Bank",
  "E-Wallet",
  "QRIS",
] as const;

export const BANK_PROVIDERS = [
  "BCA",
  "BRI",
  "Mandiri",
  "BNI",
  "Bank Jago",
  "SeaBank",
] as const;

export const EWALLET_PROVIDERS = [
  "DANA",
  "GoPay",
  "OVO",
  "ShopeePay",
] as const;

export const OTHER_PROVIDER = "Lainnya";
export const PAYMENT_METHOD_SEPARATOR = " - ";
const MAX_PROVIDER_LENGTH = 50;

export type PaymentMethodCategory = (typeof PAYMENT_METHOD_CATEGORIES)[number];

export type PaymentMethodSelection = {
  category: PaymentMethodCategory | "";
  provider: string;
  customProvider: string;
  legacyValue?: string | null;
};

function isPaymentMethodCategory(value: string): value is PaymentMethodCategory {
  return PAYMENT_METHOD_CATEGORIES.some((category) => category === value);
}

function providerLabel(category: PaymentMethodCategory): string {
  return category === "Transfer Bank" ? "bank" : "e-wallet";
}

export function parsePaymentMethod(
  value: string | null | undefined,
): PaymentMethodSelection {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) {
    return { category: "", provider: "", customProvider: "", legacyValue: null };
  }

  if (isPaymentMethodCategory(raw)) {
    if (raw === "Tunai" || raw === "QRIS") {
      return { category: raw, provider: "", customProvider: "", legacyValue: null };
    }
    return { category: raw, provider: "", customProvider: "", legacyValue: raw };
  }

  const separatorIndex = raw.indexOf(PAYMENT_METHOD_SEPARATOR);
  if (separatorIndex > 0) {
    const category = raw.slice(0, separatorIndex).trim();
    const provider = raw
      .slice(separatorIndex + PAYMENT_METHOD_SEPARATOR.length)
      .trim();
    if (isPaymentMethodCategory(category) && provider) {
      if (category === "Tunai" || category === "QRIS") {
        return { category: "", provider: "", customProvider: "", legacyValue: raw };
      }
      const isKnown =
        category === "Transfer Bank"
          ? BANK_PROVIDERS.some((item) => item === provider)
          : EWALLET_PROVIDERS.some((item) => item === provider);
      if (isKnown) {
        return { category, provider, customProvider: "", legacyValue: null };
      }
      return {
        category,
        provider: OTHER_PROVIDER,
        customProvider: provider,
        legacyValue: null,
      };
    }
  }

  return { category: "", provider: "", customProvider: "", legacyValue: raw };
}

export function formatPaymentMethod(selection: PaymentMethodSelection): string {
  const category = selection.category;
  if (!category) return selection.legacyValue?.trim() ?? "";
  if (category === "Tunai" || category === "QRIS") return category;

  const provider = (
    selection.provider === OTHER_PROVIDER
      ? selection.customProvider
      : selection.provider
  ).trim();
  return provider
    ? `${category}${PAYMENT_METHOD_SEPARATOR}${provider}`
    : category;
}

export function validatePaymentMethodValue(value: unknown): string | null {
  if (typeof value !== "string") return "Metode pembayaran wajib dipilih.";

  const raw = value.trim();
  if (!raw) return "Metode pembayaran wajib dipilih.";
  if (raw === "Tunai" || raw === "QRIS") return null;
  if (raw === "Transfer Bank" || raw === "E-Wallet") {
    return `Pilih ${providerLabel(raw)} spesifik.`;
  }

  const separatorIndex = raw.indexOf(PAYMENT_METHOD_SEPARATOR);
  if (separatorIndex <= 0) return "Metode pembayaran tidak valid.";

  const category = raw.slice(0, separatorIndex).trim();
  if (
    !isPaymentMethodCategory(category) ||
    category === "Tunai" ||
    category === "QRIS"
  ) {
    return "Metode pembayaran tidak valid.";
  }

  const provider = raw
    .slice(separatorIndex + PAYMENT_METHOD_SEPARATOR.length)
    .trim();
  if (!provider || provider === OTHER_PROVIDER) {
    return `Pilih ${providerLabel(category)} spesifik.`;
  }
  if (provider.length > MAX_PROVIDER_LENGTH) {
    return `Nama ${providerLabel(category)} terlalu panjang.`;
  }
  return null;
}

export function isValidPaymentMethodValue(value: unknown): value is string {
  return validatePaymentMethodValue(value) === null;
}

export function resolvePaymentMethodLabel(
  value: string | null | undefined,
): string {
  const raw = typeof value === "string" ? value.trim() : "";
  return raw || "-";
}

export const paymentMethodSchema = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    const error = validatePaymentMethodValue(value);
    if (error) {
      ctx.addIssue({ code: "custom", message: error });
    }
  });
