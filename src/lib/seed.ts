import { addWeeks, formatISO, startOfWeek } from "date-fns";
import type { WeekRow } from "./types";

// Realistic 12 weeks of historical data for "The Seaview Hotel" (120 rooms)
// Cash declines from ~£580k to ~£312k. Summer peak weeks are higher.
export function generateSeedHistory(): WeekRow[] {
  const today = new Date();
  const firstMonday = startOfWeek(addWeeks(today, -12), { weekStartsOn: 1 });

  const occupancies = [0.66, 0.69, 0.72, 0.74, 0.78, 0.81, 0.82, 0.79, 0.76, 0.71, 0.68, 0.65];
  const adrs       = [108, 110, 112, 115, 120, 124, 125, 122, 118, 114, 110, 107];
  const energy     = [9800, 10200, 10800, 11200, 12400, 13100, 13400, 12900, 12100, 11200, 10500, 10000];
  const supplier   = [14500, 15100, 16200, 17000, 18500, 19400, 19800, 19000, 17900, 16500, 15500, 14700];

  let cash = 580000;
  const rows: WeekRow[] = [];
  for (let i = 0; i < 12; i++) {
    const weekStart = addWeeks(firstMonday, i);
    const occupancy = occupancies[i];
    const adr = adrs[i];
    const roomsSold = Math.round(120 * 7 * occupancy);
    const revenue = Math.round(roomsSold * adr);
    const labourPct = 0.19 + (i % 4) * 0.008; // 19%–22%
    const labourCost = Math.round(revenue * labourPct);
    const energyCost = energy[i];
    const supplierCost = supplier[i];
    const netFlow = revenue - labourCost - energyCost - supplierCost - 8000; // other fixed
    cash = Math.round(cash + netFlow - 24000); // debt service / drawings
    rows.push({
      weekStart: formatISO(weekStart, { representation: "date" }),
      weekLabel: `W${i + 1}`,
      occupancy,
      revenue,
      adr,
      labourCost,
      energyCost,
      supplierCost,
      cashBalance: cash,
      bookings: roomsSold,
    });
  }
  // Force end cash near £312k
  const target = 312000;
  const diff = target - rows[rows.length - 1].cashBalance;
  const step = diff / rows.length;
  rows.forEach((r, i) => (r.cashBalance = Math.round(r.cashBalance + step * (i + 1))));
  return rows;
}
