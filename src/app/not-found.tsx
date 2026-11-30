import { Button } from "@/components/ui";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card p-8 text-center shadow-xs">
        <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          404
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Alamat atau data yang Anda cari tidak tersedia, mungkin sudah dihapus,
          atau tautannya tidak valid.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button render={<Link href="/dashboard" />} variant="default">
            Kembali ke Dashboard
          </Button>
          <Button render={<Link href="/login" />} variant="outline">
            Ke Halaman Login
          </Button>
        </div>
      </div>
    </div>
  );
}
