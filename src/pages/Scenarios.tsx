import { useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { AlertTriangle } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard, Pill } from "@/components/SectionCard";
import { useStore } from "@/lib/store";
import { runScenario } from "@/lib/engine";
import { fmtGBP, fmtPct, fmtSigned } from "@/lib/format";
import type { ScenarioType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPES: { key: ScenarioType; label: string }[] = [
  { key: "occupancy", label: "Occupancy Change" },
  { key: "energy", label: "Energy Cost Change" },
  { key: "labour", label: "Labour Cost Change" },
  { key: "event", label: "Local Event / Demand" },
  { key: "ota", label: "OTA Mix Change" },
  { key: "cancellation", label: "Cancellation Spike" },
];

export default function Scenarios() {
  const { history, forecast } = useStore();
  const [type, setType] = useState<ScenarioType>("occupancy");
  const [change, setChange] = useState(-20);
  const [duration, setDuration] = useState(6);
  const [startWeek, setStartWeek] = useState<string>(forecast[0]?.weekLabel ?? "F1");
  const [committed, setCommitted] = useState({ type, change, duration });

  const startCash = history[history.length - 1]?.cashBalance ?? 0;

  const result = useMemo(
    () => runScenario(committed.type, committed.change / 100, committed.duration, forecast, startCash),
    [committed, forecast, startCash],
  );

  const chartData = result.rows.map((r) => ({
    week: r.weekLabel,
    base: r.revenue,
    scenario: r.scRevenue,
  }));

  const activeLabel = TYPES.find((t) => t.key === committed.type)?.label ?? "";

  return (
    <AppLayout title="Scenario Modelling" subtitle="Test operational decisions before you make them">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left controls */}
        <SectionCard title="Scenario Controls" className="lg:col-span-4">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium">Scenario type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ScenarioType)}
                className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 text-[13px] outline-none focus:border-primary"
              >
                {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[12px] font-medium">Change</label>
                <span className="font-mono-num text-[12px] font-semibold text-primary">{change > 0 ? "+" : ""}{change}%</span>
              </div>
              <input type="range" min={-40} max={40} value={change} onChange={(e) => setChange(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" />
              <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>-40%</span><span>0%</span><span>+40%</span></div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[12px] font-medium">Duration</label>
                <span className="font-mono-num text-[12px] font-semibold text-primary">{duration} weeks</span>
              </div>
              <input type="range" min={1} max={12} value={duration} onChange={(e) => setDuration(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium">Start week</label>
              <select
                value={startWeek}
                onChange={(e) => setStartWeek(e.target.value)}
                className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 text-[13px] outline-none focus:border-primary"
              >
                {forecast.map((r) => <option key={r.weekLabel} value={r.weekLabel}>{r.weekLabel} · {r.weekStart}</option>)}
              </select>
            </div>

            <button
              onClick={() => setCommitted({ type, change, duration })}
              className="w-full rounded-[8px] bg-primary px-3 py-2.5 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Run Scenario Analysis
            </button>
          </div>
        </SectionCard>

        {/* Right results */}
        <div className="space-y-4 lg:col-span-8">
          <div className="hf-card flex items-center gap-2 px-4 py-3">
            <span className="text-[12px] text-muted-foreground">Active scenario:</span>
            <Pill tone="primary">{activeLabel} · {committed.change > 0 ? "+" : ""}{committed.change}% · {committed.duration} wks</Pill>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <ResultCard label="Revenue Impact" value={fmtSigned(result.revImpact, (n) => fmtGBP(n, { compact: true }))} sub={fmtSigned(result.revImpactPct * 100, (n) => `${n.toFixed(1)}%`)} positive={result.revImpact >= 0} />
            <ResultCard label="Labour Impact" value={fmtSigned(result.labourImpact, (n) => fmtGBP(n, { compact: true }))} sub={fmtSigned(result.labourImpactPct * 100, (n) => `${n.toFixed(1)}%`)} positive={result.labourImpact <= 0} />
            <ResultCard label="Margin Impact" value={fmtSigned(result.marginDelta * 100, (n) => `${n.toFixed(1)}pp`)} sub={`new ${fmtPct(result.newMargin)}`} positive={result.marginDelta >= 0} />
            <ResultCard label="Cash Runway" value={`${result.runwayWeeks.toFixed(1)} wks`} sub={fmtSigned(result.runwayDelta, (n) => `${n.toFixed(1)} wks`)} positive={result.runwayDelta >= 0} />
          </div>

          <SectionCard title="Base vs Scenario Revenue" subtitle="Weekly comparison">
            <div className="h-[260px]">
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <YAxis tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                  <Tooltip formatter={(v: number) => fmtGBP(v, { compact: true })} contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="base" name="Base Forecast" fill="hsl(var(--primary) / 0.4)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="scenario" name="Scenario" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>

          {result.runwayWeeks < 8 && (
            <div className="rounded-[10px] border border-destructive/30 bg-destructive/5 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                <div>
                  <h3 className="text-[13px] font-semibold text-destructive">CFO Recommended Actions</h3>
                  <ul className="mt-2 space-y-1 text-[12px] text-foreground">
                    <li>• Cash runway falls below 8 weeks — accelerate receivables and renegotiate supplier terms.</li>
                    <li>• Tighten variable rota by 5% during low-occupancy weeks to recover ~£18k of labour.</li>
                    <li>• Run a 7-day midweek promo to lift occupancy 3pp before the impact window.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function ResultCard({ label, value, sub, positive }: { label: string; value: string; sub: string; positive: boolean }) {
  return (
    <div className="hf-card p-3">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={cn("mt-1 font-mono-num text-[18px] font-bold", positive ? "text-success" : "text-destructive")}>{value}</div>
      <div className="text-[11px] text-muted-foreground">{sub}</div>
    </div>
  );
}
