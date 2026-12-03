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
    <main className="bg-batik-login flex min-h-screen items-center justify-center px-4">
      <div className="card-login-glass w-full max-w-sm rounded-xl p-8">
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
