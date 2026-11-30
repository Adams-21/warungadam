import { describe, expect, it } from "vitest";
import {
  calculateKpiTrend,
  formatTrendLabel,
  previousPeriod,
  startOfNextDay,
} from "./dashboard-trend";

describe("Periode Pembanding Dashboard", () => {
  it("menggeser periode tujuh hari ke tujuh hari sebelumnya", () => {
    const previous = previousPeriod(
      new Date(2026, 2, 1),
      new Date(2026, 2, 7),
    );
    expect(previous.from).toEqual(new Date(2026, 1, 22));
    expect(previous.to).toEqual(new Date(2026, 1, 28));
  });

  it("menjaga durasi setara saat melewati awal bulan dan untuk satu hari", () => {
    expect(
      previousPeriod(new Date(2026, 2, 1), new Date(2026, 2, 3)),
    ).toEqual({
      from: new Date(2026, 1, 26),
      to: new Date(2026, 1, 28),
    });
    expect(
      previousPeriod(new Date(2026, 0, 1), new Date(2026, 0, 1)),
    ).toEqual({
      from: new Date(2025, 11, 31),
      to: new Date(2025, 11, 31),
    });
    expect(startOfNextDay(new Date(2026, 1, 28))).toEqual(
      new Date(2026, 1, 29),
    );
  });
});

describe("Indikator Tren KPI", () => {
  it("menampilkan kenaikan dan penurunan dalam persentase satu desimal", () => {
    expect(calculateKpiTrend(112_500, 100_000)).toEqual({
      direction: "up",
      label: "+12,5%",
    });
    expect(calculateKpiTrend(958_000, 1_000_000)).toEqual({
      direction: "down",
      label: "-4,2%",
    });
    expect(formatTrendLabel(12.5, "up")).toBe("+12,5%");
    expect(formatTrendLabel(4.2, "down")).toBe("-4,2%");
  });

  it("memakai indikator netral saat tidak ada perubahan atau data", () => {
    expect(calculateKpiTrend(0, 0)).toEqual({
      direction: "neutral",
      label: "0%",
    });
    expect(calculateKpiTrend(500_000, 500_000)).toEqual({
      direction: "neutral",
      label: "0%",
    });
  });

  it("menghindari pembagian nol saat periode sebelumnya kosong", () => {
    expect(calculateKpiTrend(750_000, 0)).toEqual({
      direction: "up",
      label: "+100,0%",
    });
    expect(calculateKpiTrend(-250_000, 0)).toEqual({
      direction: "down",
      label: "-100,0%",
    });
  });

  it("menandai laba minus tetap merah dan panah turun", () => {
    expect(
      calculateKpiTrend(-50_000, -100_000, { negativeIsDown: true }),
    ).toEqual({ direction: "down", label: "-50,0%" });
    expect(
      calculateKpiTrend(-50_000, 100_000, { negativeIsDown: true }),
    ).toEqual({ direction: "down", label: "-150,0%" });
  });

  it("menerima nilai bigint dan menolak nilai tak hingga", () => {
    expect(calculateKpiTrend(BigInt(1_500_000), BigInt(1_000_000))).toEqual({
      direction: "up",
      label: "+50,0%",
    });
    expect(calculateKpiTrend(Number.POSITIVE_INFINITY, 0)).toEqual({
      direction: "neutral",
      label: "0%",
    });
  });
});
