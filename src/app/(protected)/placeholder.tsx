import { PageHeading } from "@/components/ui";

export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <PageHeading title={title} description={description} />
      <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center shadow-xs">
        <p className="text-sm font-medium text-foreground">
          Modul ini akan segera tersedia.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Saat ini fokus pengembangan ada pada menu Master Data.
        </p>
      </div>
    </>
  );
}
