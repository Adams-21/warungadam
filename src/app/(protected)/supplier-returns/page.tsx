import { SupplierReturnResolution } from "@prisma/client";
import Link from "next/link";
import { ChevronRight, Filter, Plus } from "lucide-react";
import { cn } from "cn";
import {
  Button,
  DateRangeFields,
  EmptyState,
  Input,
  Label,
  PageHeading,
  Panel,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui";
import { SelectField } from "@/components/select-field";
import { buildDateBounds } from "@/lib/date-range";
import { formatRupiah } from "@/lib/format";
import { humanizeStatusLabel } from "@/lib/status-labels";
import { prisma } from "@/lib/prisma";
import { firstValue } from "./supplier-return-rules";
import type { SupplierReturnListItemView } from "./types";

export const instant = false;

type SearchParams = Promise<{
  q?: string | string[];
  resolution_type?: string | string[];
  date_from?: string | string[];
  date_to?: string | string[];
}>;

export default async function SupplierReturnsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const query = firstValue(params.q)?.trim() ?? "";
  const dateFrom = firstValue(params.date_from) ?? "";
  const dateTo = firstValue(params.date_to) ?? "";
  const resolutionRaw = firstValue(params.resolution_type);
  const resolution = resolutionRaw &&
    Object.values(SupplierReturnResolution).includes(
      resolutionRaw as SupplierReturnResolution,
    )
    ? (resolutionRaw as SupplierReturnResolution)
    : undefined;

  const where: {
    return_number?: { contains: string; mode: "insensitive" };
    resolution_type?: SupplierReturnResolution;
    return_date?: { gte?: Date; lte?: Date };
  } = {};
  if (query) where.return_number = { contains: query, mode: "insensitive" };
  if (resolution) where.resolution_type = resolution;
  const dateBounds = buildDateBounds(dateFrom, dateTo);
  if (dateBounds) where.return_date = dateBounds;

  const rows = await prisma.supplierReturns.findMany({
    where,
    orderBy: { return_date: "desc" },
    take: 200,
    select: {
      id: true,
      return_number: true,
      return_date: true,
      resolution_type: true,
      calculated_return_amount: true,
      return_amount: true,
      settlement_date: true,
      reason: true,
      purchase: {
        select: {
          purchase_number: true,
          supplier: { select: { name: true } },
        },
      },
      _count: { select: { items: true } },
    },
  });

  const views: SupplierReturnListItemView[] = rows.map((row) => ({
    id: row.id,
    return_number: row.return_number,
    purchase_number: row.purchase.purchase_number,
    supplier_name: row.purchase.supplier.name,
    return_date: row.return_date.toISOString(),
    resolution_type: row.resolution_type,
    calculated_return_amount: Number(row.calculated_return_amount),
    return_amount: Number(row.return_amount),
    settlement_date: row.settlement_date?.toISOString() ?? null,
    reason: row.reason,
    total_items: row._count.items,
  }));

  const totalAmount = views.reduce((sum, row) => sum + row.return_amount, 0);

  return (
    <>
      <PageHeading
        title="Retur Supplier"
        description="Catat pengembalian barang ke supplier dan dampaknya pada stok serta tagihan."
        actions={
          <Button
            render={<Link href="/supplier-returns/new" />}
            variant="default"
          >
            Catat Retur Supplier
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Panel title="Jumlah Retur">
          <p className="text-2xl font-semibold text-foreground">{views.length}</p>
        </Panel>
        <Panel title="Total Nominal Retur">
          <p className="text-2xl font-semibold text-foreground">
            {formatRupiah(totalAmount)}
          </p>
        </Panel>
      </div>

      <Panel title="Daftar Retur Supplier" description="Maksimal 200 retur terbaru ditampilkan.">
        <form method="get" className="mb-5 grid gap-3 md:grid-cols-[2fr_1fr_2fr_auto]">
          <div>
            <Label htmlFor="q" className="text-sm font-medium">
              Nomor Retur
            </Label>
            <Input
              id="q"
              name="q"
              defaultValue={query}
              placeholder="Cari nomor retur"
              className="mt-1 h-10 bg-card"
            />
          </div>
          <div>
            <Label htmlFor="resolution_type" className="text-sm font-medium">
              Penyelesaian
            </Label>
            <SelectField
              name="resolution_type"
              defaultValue={resolution ?? ""}
              id="resolution_type"
              className="mt-1 h-10 w-full bg-card"
              placeholder="Semua"
            >
              <option value="">Semua</option>
              {Object.values(SupplierReturnResolution).map((item) => (
                <option key={item} value={item}>
                  {humanizeStatusLabel(item)}
                </option>
              ))}
            </SelectField>
          </div>
          <DateRangeFields from={dateFrom} to={dateTo} />
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="self-end"
          >
            Filter
          </Button>
        </form>

        {views.length === 0 ? (
          <EmptyState
            compact
            title="Belum ada retur supplier"
            description="Belum ada retur supplier yang cocok dengan filter."
          />
        ) : (
          <Table className="min-w-full divide-y divide-border">
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-muted/60">
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nomor</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tanggal</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Pembelian</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Penyelesaian</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nominal</TableHead>
                <TableHead className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-border">
              {views.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/60">
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                    <p className="font-medium text-foreground">{row.return_number}</p>
                    <p className="text-xs text-muted-foreground">{row.reason}</p>
                  </TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                    {new Date(row.return_date).toLocaleDateString("id-ID")}
                  </TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                    <p>{row.purchase_number}</p>
                    <p className="text-xs text-muted-foreground">{row.supplier_name}</p>
                  </TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                    <StatusBadge status={row.resolution_type} />
                  </TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                    <p>{formatRupiah(row.return_amount)}</p>
                    <p className="text-xs text-muted-foreground">
                      Otomatis {formatRupiah(row.calculated_return_amount)}
                    </p>
                  </TableCell>
                  <TableCell className="px-3 py-3 align-top text-sm text-foreground">
                    <Button
                      render={<Link href={`/supplier-returns/${row.id}`} />}
                      variant="outline"
                      size="sm"
                    >
                      <ChevronRight className="h-4 w-4" />
                      Detail
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>
    </>
  );
}
