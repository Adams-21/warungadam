import { ChangePasswordForm } from "@/app/change-password/ChangePasswordForm";
import { logoutAction } from "@/app/login/actions";
import { CompactActionForm } from "@/components/compact-action-form";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageHeading,
} from "@/components/ui";
import { requireAuth } from "@/lib/auth";
import { LogOut } from "lucide-react";
import { resolveAccountRoleLabel } from "./settings-rules";

export const instant = false;

export default async function SettingsPage() {
  const user = await requireAuth();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <PageHeading
        title="Pengaturan"
        description="Kelola profil dan keamanan akun Anda."
      />
      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-lg font-semibold text-foreground">
            Profil &amp; Keamanan Akun
          </CardTitle>
          <CardDescription>
            Informasi akun yang sedang digunakan dan pengelolaan kata sandi.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Nama pengguna
              </dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {user.username}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Peran
              </dt>
              <dd className="mt-1">
                <Badge
                  variant="outline"
                  className="border-[#BFDBFE] bg-[#EFF6FF] text-[#1D63DC]"
                >
                  {resolveAccountRoleLabel(user.role)}
                </Badge>
              </dd>
            </div>
          </dl>
          <div className="mt-6 border-t border-border pt-6">
            <h2 className="text-sm font-semibold text-foreground">
              Ganti Password
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Perbarui password akun pengelola Anda.
            </p>
            <ChangePasswordForm />
          </div>
        </CardContent>
        <CardContent className="border-t border-border bg-muted/40 py-4">
          <CompactActionForm
            action={logoutAction}
            submitLabel={
              <span className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                Log Out
              </span>
            }
            variant="outline"
            buttonClassName="h-10 w-full"
          />
        </CardContent>
      </Card>
    </div>
  );
}
