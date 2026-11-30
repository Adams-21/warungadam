import { redirect } from "next/navigation";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";
import { LOGIN_UNAVAILABLE_MESSAGE } from "./login-rules";

export const instant = false;

export default async function LoginPage() {
  let user: CurrentUser | null = null;
  let sessionCheckFailed = false;

  try {
    user = await getCurrentUser();
  } catch {
    sessionCheckFailed = true;
  }

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 shadow-xs">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          BizManage
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Masuk menggunakan akun pengelola Anda.
        </p>
        {sessionCheckFailed ? (
          <p
            className="mt-4 rounded-xl border border-border bg-muted p-3 text-sm text-foreground"
            role="alert"
          >
            {LOGIN_UNAVAILABLE_MESSAGE}
          </p>
        ) : null}
        <LoginForm />
      </div>
    </main>
  );
}
