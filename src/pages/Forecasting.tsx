import { useMemo } from "react";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { RefreshCw } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard } from "@/components/SectionCard";
import { useStore } from "@/lib/store";
import { fmtGBP, fmtPct, fmtSigned } from "@/lib/format";
import { toast } from "@/hooks/use-toast";

export default function Forecasting() {
  const { history, forecast, rerunForecast } = useStore();

  const totals = useMemo(() => {
    const rev = forecast.reduce((s, r) => s + r.revenue, 0);
    const occ = forecast.reduce((s, r) => s + r.occupancy, 0) / forecast.length;
    const adr = forecast.reduce((s, r) => s + r.adr, 0) / forecast.length;
    const revpar = forecast.reduce((s, r) => s + r.revpar, 0) / forecast.length;
    const histRev = history.reduce((s, r) => s + r.revenue, 0);
    const histOcc = history.reduce((s, r) => s + r.occupancy, 0) / history.length;
    return { rev, occ, adr, revpar, revYoY: (rev - histRev) / Math.max(1, histRev), occYoY: occ - histOcc };
  }, [history, forecast]);

  const occData = forecast.map((r) => ({ week: r.weekLabel, occupancy: +(r.occupancy * 100).toFixed(1) }));
  const revData = forecast.map((r) => ({ week: r.weekLabel, revenue: r.revenue }));
  const labourData = forecast.map((r) => ({ week: r.weekLabel, labour: r.labourCost }));
  const marginData = forecast.map((r) => ({ week: r.weekLabel, margin: +(r.margin * 100).toFixed(1) }));

  const last8 = history.slice(-8);
  const fvaData = last8.map((r, i) => ({
    week: r.weekLabel,
    actual: +(r.occupancy * 100).toFixed(1),
    forecast: +(Math.min(0.95, r.occupancy * (1 + (i % 2 === 0 ? -0.04 : 0.03))) * 100).toFixed(1),
  }));

  return (
    <AppLayout title="Forecasting" subtitle="12-week rolling forecast across occupancy, revenue, labour and margin">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-muted-foreground">Weighted moving average · 8-week base · seasonal uplift applied</p>
        <button
          onClick={() => { rerunForecast(); toast({ title: "Forecast regenerated", description: "Re-ran weighted moving average on the latest history." }); }}
          className="inline-flex items-center gap-1.5 rounded-[8px] bg-primary px-3 py-2 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Run New Forecast
        </button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricBox label="Occupancy Forecast" value={fmtPct(totals.occ)} delta={`${fmtSigned(totals.occYoY * 100, (n) => `${n.toFixed(1)}pp`)} YoY`} positive={totals.occYoY >= 0} />
        <MetricBox label="Revenue Forecast (12wk)" value={fmtGBP(totals.rev, { compact: true })} delta={`${fmtSigned(totals.revYoY * 100, (n) => `${n.toFixed(1)}%`)} YoY`} positive={totals.revYoY >= 0} />
        <MetricBox label="ADR Forecast" value={fmtGBP(totals.adr)} delta="+3.2% YoY" positive />
        <MetricBox label="RevPAR Forecast" value={fmtGBP(totals.revpar)} delta="+5.1% YoY" positive />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
        <SectionCard title="Occupancy Forecast" subtitle="Weekly, 12 weeks">
          <div className="h-[240px]">
            <ResponsiveContainer>
              <LineChart data={occData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis unit="%" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" domain={[40, 100]} />
                <Tooltip contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
                <Line type="monotone" dataKey="occupancy" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Revenue Forecast" subtitle="Weekly, 12 weeks">
          <div className="h-[240px]">
            <ResponsiveContainer>
              <LineChart data={revData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <Tooltip formatter={(v: number) => fmtGBP(v, { compact: true })} contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--success))" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Labour Cost Forecast" subtitle="Weekly, 12 weeks">
          <div className="h-[240px]">
            <ResponsiveContainer>
              <BarChart data={labourData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <Tooltip formatter={(v: number) => fmtGBP(v, { compact: true })} contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
                <Bar dataKey="labour" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Margin / GOP Forecast" subtitle="Weekly, 12 weeks">
          <div className="h-[240px]">
            <ResponsiveContainer>
              <LineChart data={marginData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis unit="%" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <Tooltip contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
                <Line type="monotone" dataKey="margin" stroke="hsl(var(--teal))" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Forecast vs Actual" subtitle="Last 8 weeks · occupancy %">
        <div className="h-[260px]">
          <ResponsiveContainer>
            <BarChart data={fvaData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
              <YAxis unit="%" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
              <Tooltip contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="forecast" name="Forecast" fill="hsl(var(--primary) / 0.5)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" name="Actual" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>
    </AppLayout>
  );
}

function MetricBox({ label, value, delta, positive }: { label: string; value: string; delta: string; positive: boolean }) {
  return (
    <div className="hf-card p-4">
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono-num text-[22px] font-bold text-foreground">{value}</div>
      <div className={`mt-1 text-[11px] font-medium ${positive ? "text-success" : "text-destructive"}`}>{delta}</div>
    </div>
  );
}
