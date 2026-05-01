import { useMemo } from "react";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Legend } from "recharts";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard } from "@/components/SectionCard";
import { useStore } from "@/lib/store";
import { fmtGBP } from "@/lib/format";
import { addDays, format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

export default function CashFlow() {
  const { history, forecast } = useStore();
  const startCash = history[history.length - 1]?.cashBalance ?? 0;

  const summary = useMemo(() => {
    const next4 = forecast.slice(0, 4);
    const expectedReceipts = next4.reduce((s, r) => s + r.revenue, 0);
    const expectedOutflows = next4.reduce((s, r) => s + r.labourCost + r.energyCost + r.supplierCost + 8000 + 24000, 0);
    const weeklyBurn = forecast.reduce((s, r) => s + (r.labourCost + r.energyCost + r.supplierCost), 0) / forecast.length;
    const runway = startCash / Math.max(1, weeklyBurn * 0.5);
    return { startCash, expectedReceipts, expectedOutflows, runway };
  }, [forecast, startCash]);

  const cashData = forecast.map((r) => ({ week: r.weekLabel, cash: r.cashBalance, threshold: 250000 }));

  // Group monthly inflow vs outflow (rough buckets of 4 weeks)
  const monthly = [0, 1, 2].map((i) => {
    const slice = forecast.slice(i * 4, (i + 1) * 4);
    const inflow = slice.reduce((s, r) => s + r.revenue, 0);
    const outflow = slice.reduce((s, r) => s + r.labourCost + r.energyCost + r.supplierCost + 32000, 0);
    return { month: `Month ${i + 1}`, inflow, outflow };
  });

  // Schedule for next 4 weeks
  const baseDate = parseISO(forecast[0]?.weekStart ?? new Date().toISOString());
  const schedule = [
    { date: format(addDays(baseDate, 1), "d MMM"), description: "OTA receipts (Booking.com)", amount: 38400 },
    { date: format(addDays(baseDate, 3), "d MMM"), description: "Payroll run – week 1", amount: -42600 },
    { date: format(addDays(baseDate, 5), "d MMM"), description: "Direct booking deposits", amount: 24800 },
    { date: format(addDays(baseDate, 7), "d MMM"), description: "Energy supplier (E.ON)", amount: -11200 },
    { date: format(addDays(baseDate, 10), "d MMM"), description: "Supplier invoices batch", amount: -18400 },
    { date: format(addDays(baseDate, 14), "d MMM"), description: "Card receipts week 2", amount: 41200 },
    { date: format(addDays(baseDate, 17), "d MMM"), description: "Payroll run – week 2", amount: -43100 },
    { date: format(addDays(baseDate, 22), "d MMM"), description: "Quarterly insurance", amount: -8900 },
  ];

  return (
    <AppLayout title="Cash Flow" subtitle="Liquidity position and 12-week forecast">
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <BorderCard color="hsl(var(--info-purple))" label="Current Cash Balance" value={fmtGBP(summary.startCash, { compact: true })} sub="As of latest sync" />
        <BorderCard color="hsl(var(--success))" label="Expected Receipts (4wk)" value={fmtGBP(summary.expectedReceipts, { compact: true })} sub="From bookings & OTA" />
        <BorderCard color="hsl(var(--destructive))" label="Expected Outflows (4wk)" value={fmtGBP(summary.expectedOutflows, { compact: true })} sub="Payroll · suppliers · energy" />
        <BorderCard color="hsl(var(--warning))" label="Cash Runway" value={`${summary.runway.toFixed(1)} wks`} sub="At current burn rate" />
      </div>

      <SectionCard title="12-Week Cash Flow" subtitle="Balance vs £250k minimum threshold" className="mb-4">
        <div className="h-[300px]">
          <ResponsiveContainer>
            <LineChart data={cashData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
              <YAxis tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
              <Tooltip formatter={(v: number) => fmtGBP(v, { compact: true })} contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
              <ReferenceLine y={250000} stroke="hsl(var(--destructive))" strokeDasharray="4 4" label={{ value: "Min £250k", fontSize: 10, fill: "hsl(var(--destructive))" }} />
              <Line type="monotone" dataKey="cash" stroke="hsl(var(--info-purple))" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <SectionCard title="Inflow vs Outflow" subtitle="Monthly grouped">
          <div className="h-[260px]">
            <ResponsiveContainer>
              <BarChart data={monthly} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <Tooltip formatter={(v: number) => fmtGBP(v, { compact: true })} contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="inflow" name="Inflow" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outflow" name="Outflow" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Payment Schedule" subtitle="Next 4 weeks">
          <div className="overflow-hidden rounded-md border border-[hsl(var(--card-border))]">
            <table className="w-full text-[12px]">
              <thead className="bg-secondary text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Date</th>
                  <th className="px-3 py-2 text-left font-medium">Description</th>
                  <th className="px-3 py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((s, i) => (
                  <tr key={i} className="border-t border-[hsl(var(--card-border))]">
                    <td className="px-3 py-2 text-foreground">{s.date}</td>
                    <td className="px-3 py-2 text-foreground">{s.description}</td>
                    <td className={cn("px-3 py-2 text-right font-mono-num font-semibold", s.amount >= 0 ? "text-success" : "text-destructive")}>
                      {s.amount >= 0 ? "+" : ""}{fmtGBP(s.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </AppLayout>
  );
}

function BorderCard({ color, label, value, sub }: { color: string; label: string; value: string; sub: string }) {
  return (
    <div className="hf-card p-4" style={{ borderLeft: `3px solid ${color}` }}>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono-num text-[20px] font-bold text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground">{sub}</div>
    </div>
  );
}
