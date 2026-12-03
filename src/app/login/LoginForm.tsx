"use client";

import { useActionState } from "react";
import { Button, Input, Label } from "@/components/ui";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div>
        <Label
          htmlFor="username"
          className="block text-sm font-medium text-foreground"
        >
          Username
        </Label>
        <Input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          className="mt-1 h-10 bg-white/90"
        />
      </div>
      <div>
        <Label
          htmlFor="password"
          className="block text-sm font-medium text-foreground"
        >
          Password
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1 h-10 bg-white/90"
        />
      </div>
      {state.error ? (
        <p
          className="rounded-xl border border-border bg-muted p-3 text-sm text-foreground"
          role="alert"
          aria-live="polite"
        >
          {state.error}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="default"
        size="lg"
        disabled={pending}
        className="w-full"
      >
        {pending ? "Memproses..." : "Masuk"}
      </Button>
    </form>
  );
}
