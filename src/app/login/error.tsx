"use client";

import { Button } from "@/components/ui";
import { LOGIN_UNAVAILABLE_MESSAGE } from "./login-rules";

export default function Error({
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-center shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Halaman login tidak dapat dimuat
        </h1>
        <p className="mt-2 text-sm text-muted-foreground" role="alert">
          {LOGIN_UNAVAILABLE_MESSAGE}
        </p>
        <Button
          type="button"
          onClick={retry ?? reset}
          variant="default"
          className="mt-6 w-full"
        >
          Coba Lagi
        </Button>
      </div>
    </main>
  );
}
