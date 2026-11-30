import Link from "next/link";
import { Button } from "@/components/ui";
import { requireAuth } from "@/lib/auth";
import { ChangePasswordForm } from "./ChangePasswordForm";

export const instant = false;

export default async function ChangePasswordPage() {
  await requireAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 shadow-xs">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Ganti Password
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Perbarui password akun pengelola Anda.
        </p>
        <ChangePasswordForm />
        <Button
          render={<Link href="/dashboard" />}
          variant="link"
          className="mt-4"
        >
          Kembali ke Dashboard
        </Button>
      </div>
    </main>
  );
}
