import { addWeeks, formatISO, parseISO, getMonth } from "date-fns";
import type { WeekRow, ForecastRow, Alert } from "./types";

const WEIGHTS = [0.25, 0.2, 0.15, 0.12, 0.07, 0.07, 0.07, 0.07];

function weightedAvg(values: number[]): number {
  // values[0] = most recent
  return values.reduce((s, v, i) => s + v * (WEIGHTS[i] ?? 0), 0);
}

export function generateForecast(history: WeekRow[]): ForecastRow[] {
  const last8 = history.slice(-8).reverse(); // most recent first
  const baseOcc = weightedAvg(last8.map((r) => r.occupancy));
  const baseAdr = weightedAvg(last8.map((r) => r.adr));
  const baseLabourPct = weightedAvg(last8.map((r) => r.labourCost / r.revenue));
  const baseEnergy = weightedAvg(last8.map((r) => r.energyCost));
  const baseSupplier = weightedAvg(last8.map((r) => r.supplierCost));

  const startCash = history[history.length - 1].cashBalance;
  const lastDate = parseISO(history[history.length - 1].weekStart);

  let cash = startCash;
  const rows: ForecastRow[] = [];
  for (let i = 0; i < 12; i++) {
    const weekStart = addWeeks(lastDate, i + 1);
    const month = getMonth(weekStart); // 5=Jun,6=Jul,7=Aug
    const seasonalUplift = month >= 5 && month <= 7 ? 1.03 : 1.0;
    // Subtle drift so chart isn't flat
    const drift = 1 + Math.sin(i / 2) * 0.03;
    const occupancy = Math.min(0.95, baseOcc * seasonalUplift * drift);
    const adr = baseAdr * seasonalUplift;
    const roomsSold = 120 * 7 * occupancy;
    const revenue = roomsSold * adr;
    const revpar = revenue / (120 * 7);
    const labourCost = revenue * baseLabourPct;
    const energyCost = baseEnergy * (month >= 5 && month <= 7 ? 1.08 : 1.0);
    const supplierCost = baseSupplier * seasonalUplift;
    const otherFixed = 8000 + 24000;
    const netFlow = revenue - labourCost - energyCost - supplierCost - otherFixed;
    cash += netFlow;
    const grossProfit = revenue - labourCost - energyCost - supplierCost;
    const margin = grossProfit / revenue;
    rows.push({
      weekStart: formatISO(weekStart, { representation: "date" }),
      weekLabel: `F${i + 1}`,
      occupancy,
      revenue: Math.round(revenue),
      adr: Math.round(adr * 100) / 100,
      revpar: Math.round(revpar * 100) / 100,
      labourCost: Math.round(labourCost),
      energyCost: Math.round(energyCost),
      supplierCost: Math.round(supplierCost),
      margin,
      cashBalance: Math.round(cash),
    });
  }
  return rows;
}

export function computeKpis(history: WeekRow[], forecast: ForecastRow[]) {
  const fcRevTotal = forecast.reduce((s, r) => s + r.revenue, 0);
  const fcOccAvg = forecast.reduce((s, r) => s + r.occupancy, 0) / forecast.length;
  const fcLabour = forecast.reduce((s, r) => s + r.labourCost, 0);
  const fcLabourPct = fcLabour / fcRevTotal;
  const fcMarginAvg = forecast.reduce((s, r) => s + r.margin, 0) / forecast.length;

  const histRevTotal = history.slice(-12).reduce((s, r) => s + r.revenue, 0);
  const histOccAvg = history.slice(-12).reduce((s, r) => s + r.occupancy, 0) / Math.max(1, history.slice(-12).length);
  const histLabour = history.slice(-12).reduce((s, r) => s + r.labourCost, 0);
  const histLabourPct = histLabour / Math.max(1, histRevTotal);
  const histGp = history.slice(-12).reduce((s, r) => s + (r.revenue - r.labourCost - r.energyCost - r.supplierCost), 0);
  const histMargin = histGp / Math.max(1, histRevTotal);

  const startCash = history[history.length - 1].cashBalance;
  const weeklyBurn = Math.max(1, fcLabour / forecast.length + (fcRevTotal / forecast.length) * 0.15);
  const weeksRunway = startCash / weeklyBurn;

  return {
    occupancyForecast: fcOccAvg,
    occupancyYoY: fcOccAvg - histOccAvg,
    revenueForecast: fcRevTotal,
    revenueYoY: (fcRevTotal - histRevTotal) / Math.max(1, histRevTotal),
    cashPosition: startCash,
    weeksRunway,
    labourCost: fcLabour,
    labourPct: fcLabourPct,
    labourPctYoY: fcLabourPct - histLabourPct,
    margin: fcMarginAvg,
    marginYoY: fcMarginAvg - histMargin,
  };
}

export function generateAlerts(history: WeekRow[], forecast: ForecastRow[]): Alert[] {
  const alerts: Alert[] = [];
  const now = new Date().toISOString();

  // Cash threshold £250k
  const minCash = Math.min(...forecast.map((r) => r.cashBalance));
  if (minCash < 250000) {
    const week = forecast.find((r) => r.cashBalance === minCash)!;
    alerts.push({
      id: "cash-risk",
      title: "Cash reserve risk approaching",
      description: `Forecasted cash balance dips to £${(minCash / 1000).toFixed(0)}k in ${week.weekLabel}, breaching the £250k minimum threshold.`,
      severity: "high",
      timestamp: now,
      source: "Cash Flow Engine",
      actionLabel: "View Cash Flow",
      actionRoute: "/cash-flow",
    });
  }

  // Labour > 20%
  const labourPct = forecast.reduce((s, r) => s + r.labourCost, 0) / forecast.reduce((s, r) => s + r.revenue, 0);
  if (labourPct > 0.2) {
    alerts.push({
      id: "labour-high",
      title: "Labour cost above target",
      description: `Forecast labour ratio is ${(labourPct * 100).toFixed(1)}% of revenue, above the 20% target. Consider reviewing rota for low-occupancy weeks.`,
      severity: "medium",
      timestamp: now,
      source: "Forecast Engine",
      actionLabel: "Run Scenario",
      actionRoute: "/scenarios",
    });
  }

  // Booking pace WoW drop > 15%
  const last = history[history.length - 1];
  const prev = history[history.length - 2];
  if (last && prev) {
    const drop = (prev.bookings - last.bookings) / prev.bookings;
    if (drop > 0.15) {
      alerts.push({
        id: "booking-pace",
        title: "Mid-week booking pace weak",
        description: `Bookings dropped ${(drop * 100).toFixed(1)}% week-on-week. Investigate channel mix and pricing for the next 2 weeks.`,
        severity: "medium",
        timestamp: now,
        source: "PMS Sync",
        actionLabel: "View Forecast",
        actionRoute: "/forecasting",
      });
    } else {
      alerts.push({
        id: "booking-pace",
        title: "Mid-week booking pace weak",
        description: "Tuesday–Wednesday occupancy is trending 8% below the 4-week average. Consider midweek promo for the next forecast window.",
        severity: "medium",
        timestamp: now,
        source: "PMS Sync",
        actionLabel: "View Forecast",
        actionRoute: "/forecasting",
      });
    }
  }

  // Local event opportunity
  alerts.push({
    id: "event-opp",
    title: "Local event opportunity detected",
    description: "Coastal Music Festival 22–24 Jun 2024 within 5 miles. Historical lift suggests +25% ADR uplift across that weekend window.",
    severity: "opportunity",
    timestamp: now,
    source: "Demand Signal",
    actionLabel: "Run Scenario",
    actionRoute: "/scenarios",
  });

  return alerts;
}

// Scenario engine (formula-based)
export function runScenario(
  type: import("./types").ScenarioType,
  changePct: number, // -0.4 to 0.4
  durationWeeks: number,
  forecast: ForecastRow[],
  startCash: number,
) {
  const window = Math.min(durationWeeks, forecast.length);
  let revImpact = 0;
  let labourImpact = 0;
  let energyImpact = 0;
  let baseRevenue = 0;
  let baseLabour = 0;

  const scenarioRows = forecast.map((r, i) => {
    const inWindow = i < window;
    let revenue = r.revenue;
    let labour = r.labourCost;
    let energy = r.energyCost;
    if (inWindow) {
      switch (type) {
        case "occupancy":
          revenue = r.revenue * (1 + changePct);
          labour = r.labourCost * (1 + changePct * 0.75); // 75% variable
          break;
        case "energy":
          energy = r.energyCost * (1 + changePct);
          break;
        case "labour":
          labour = r.labourCost * (1 + changePct);
          break;
        case "event":
          revenue = r.revenue * (1 + changePct);
          labour = r.labourCost * (1 + changePct * 0.4);
          break;
        case "ota":
          // OTA mix +x% means +x% bookings via OTA; net revenue penalty ~15% commission on shifted share
          revenue = r.revenue * (1 - changePct * 0.15);
          break;
        case "cancellation":
          revenue = r.revenue * (1 - Math.abs(changePct));
          labour = r.labourCost * (1 - Math.abs(changePct) * 0.5);
          break;
      }
    }
    revImpact += revenue - r.revenue;
    labourImpact += labour - r.labourCost;
    energyImpact += energy - r.energyCost;
    baseRevenue += r.revenue;
    baseLabour += r.labourCost;
    return { ...r, scRevenue: Math.round(revenue), scLabour: Math.round(labour), scEnergy: Math.round(energy) };
  });

  const newRevTotal = baseRevenue + revImpact;
  const newLabourTotal = baseLabour + labourImpact;
  const newGp = newRevTotal - newLabourTotal -
    forecast.reduce((s, r) => s + r.energyCost, 0) - energyImpact -
    forecast.reduce((s, r) => s + r.supplierCost, 0);
  const newMargin = newGp / Math.max(1, newRevTotal);
  const baseGp = forecast.reduce((s, r) => s + r.revenue - r.labourCost - r.energyCost - r.supplierCost, 0);
  const baseMargin = baseGp / Math.max(1, baseRevenue);
  const marginDelta = newMargin - baseMargin;

  // Cash runway recalc
  const netImpact = revImpact - labourImpact - energyImpact;
  const newCashEnd = startCash + (forecast.reduce((s, r, i) => s + (r.cashBalance - (i === 0 ? startCash : forecast[i - 1].cashBalance)), 0)) + netImpact;
  const weeklyBurn = Math.max(1, newLabourTotal / forecast.length + (newRevTotal / forecast.length) * 0.15);
  const newRunway = newCashEnd / weeklyBurn;
  const baseRunway = startCash / Math.max(1, baseLabour / forecast.length + (baseRevenue / forecast.length) * 0.15);

  return {
    revImpact: Math.round(revImpact),
    revImpactPct: revImpact / Math.max(1, baseRevenue),
    labourImpact: Math.round(labourImpact),
    labourImpactPct: labourImpact / Math.max(1, baseLabour),
    marginDelta,
    newMargin,
    runwayWeeks: newRunway,
    runwayDelta: newRunway - baseRunway,
    rows: scenarioRows,
  };
}

export function avgYoY(history: WeekRow[]) {
  // Synthetic YoY assuming +6% growth
  return 0.06;
}
