import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Legend,
} from "recharts";
import {
  Bed, Banknote, Wallet, Users, TrendingUp, Bell, ArrowRight,
  Database, GitBranch, LineChart as LineIcon, FlaskConical, AlertTriangle, FileText,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { KpiCard } from "@/components/KpiCard";
import { SectionCard, Pill } from "@/components/SectionCard";
import { useStore, useActiveProperty } from "@/lib/store";
import { runScenario } from "@/lib/engine";
import { benchmarks } from "@/lib/benchmarks";
import { fmtGBP, fmtPct, fmtSigned, fmtNum } from "@/lib/format";
import type { ScenarioType } from "@/lib/types";
import { cn } from "@/lib/utils";

const SCENARIOS: { key: ScenarioType; label: string; change: number }[] = [
  { key: "occupancy", label: "Occupancy -20%", change: -0.2 },
  { key: "energy", label: "Energy +15%", change: 0.15 },
  { key: "labour", label: "Labour +10%", change: 0.1 },
  { key: "event", label: "Local Event +25%", change: 0.25 },
  { key: "ota", label: "OTA Mix +30%", change: 0.3 },
];

const WORKFLOW = [
  { num: 1, label: "Data Import", sub: "PMS · Xero · CSV", icon: Database, route: "/data-import" },
  { num: 2, label: "Hotel-Finance Mapping", sub: "GL & cost centres", icon: GitBranch, route: "/mappings" },
  { num: 3, label: "Forecasting", sub: "12-week rolling", icon: LineIcon, route: "/forecasting" },
  { num: 4, label: "Scenario Modelling", sub: "What-if engine", icon: FlaskConical, route: "/scenarios" },
  { num: 5, label: "Alerts", sub: "Risk & opportunity", icon: AlertTriangle, route: "/alerts" },
  { num: 6, label: "Reporting", sub: "CFO summaries", icon: FileText, route: "/reports" },
];

export default function Dashboard() {
  const { history, forecast, alerts, kpis } = useStore();
  const property = useActiveProperty();
  const [view, setView] = useState<"weekly" | "monthly" | "quarterly">("weekly");
  const [scenarioKey, setScenarioKey] = useState<ScenarioType>("occupancy");

  const startCash = history[history.length - 1]?.cashBalance ?? 0;

  const scenario = useMemo(() => {
    const sc = SCENARIOS.find((s) => s.key === scenarioKey)!;
    return runScenario(sc.key, sc.change, 12, forecast, startCash);
  }, [scenarioKey, forecast, startCash]);

  const occRevData = forecast.map((r, i) => ({
    week: r.weekLabel,
    occupancy: +(r.occupancy * 100).toFixed(1),
    revenue: r.revenue,
  }));

  const cashData = forecast.map((r) => ({
    week: r.weekLabel,
    cash: r.cashBalance,
    threshold: 250000,
  }));

  const minCash = Math.min(...forecast.map((r) => r.cashBalance));
  const cashRisk = minCash < 250000;

  const sparkRev = history.slice(-8).map((r) => r.revenue);
  const sparkOcc = history.slice(-8).map((r) => r.occupancy * 100);
  const sparkCash = history.slice(-8).map((r) => r.cashBalance);
  const sparkLabour = history.slice(-8).map((r) => r.labourCost);
  const sparkMargin = history.slice(-8).map((r) => (r.revenue - r.labourCost - r.energyCost - r.supplierCost) / r.revenue * 100);
  const sparkAlerts = alerts.map((_, i) => i + 1);

  return (
    <AppLayout title="Dashboard" subtitle={`${property.name} · Forward 12 weeks`}>
      {/* View toggle */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-md border border-[hsl(var(--card-border))] bg-card p-0.5">
          {(["weekly", "monthly", "quarterly"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "rounded px-3 py-1 text-[12px] font-medium capitalize transition-colors",
                view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-muted-foreground">View by</span>
      </div>

      {/* KPI Row */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          icon={<Bed className="h-3.5 w-3.5" />} tone="primary" label="Occupancy"
          value={fmtPct(kpis.occupancyForecast)}
          delta={{ text: `${fmtSigned(kpis.occupancyYoY * 100, (n) => `${n.toFixed(1)}pp`)} YoY`, positive: kpis.occupancyYoY >= 0 }}
          sparkData={sparkOcc}
        />
        <KpiCard
          icon={<Banknote className="h-3.5 w-3.5" />} tone="success" label="Revenue"
          value={fmtGBP(kpis.revenueForecast, { compact: true })}
          delta={{ text: `${fmtSigned(kpis.revenueYoY * 100, (n) => `${n.toFixed(1)}%`)} YoY`, positive: kpis.revenueYoY >= 0 }}
          sparkData={sparkRev}
        />
        <KpiCard
          icon={<Wallet className="h-3.5 w-3.5" />} tone="purple" label="Cash Position"
          value={fmtGBP(kpis.cashPosition, { compact: true })}
          delta={{ text: `${kpis.weeksRunway.toFixed(1)} weeks runway`, positive: kpis.weeksRunway > 6 }}
          sparkData={sparkCash}
        />
        <KpiCard
          icon={<Users className="h-3.5 w-3.5" />} tone="warning" label="Labour Cost"
          value={fmtGBP(kpis.labourCost, { compact: true })}
          delta={{ text: `${fmtPct(kpis.labourPct)} of revenue`, positive: kpis.labourPct < 0.2 }}
          sparkData={sparkLabour}
        />
        <KpiCard
          icon={<TrendingUp className="h-3.5 w-3.5" />} tone="teal" label="Margin / GOP"
          value={fmtPct(kpis.margin)}
          delta={{ text: `${fmtSigned(kpis.marginYoY * 100, (n) => `${n.toFixed(1)}pp`)} YoY`, positive: kpis.marginYoY >= 0 }}
          sparkData={sparkMargin}
        />
        <KpiCard
          icon={<Bell className="h-3.5 w-3.5" />} tone="destructive" label="Alerts"
          value={String(alerts.length)}
          delta={{ text: `${alerts.filter((a) => a.severity === "high").length} high priority`, positive: false }}
          sparkData={sparkAlerts}
        />
      </div>

      {/* Charts Row */}
      <div className="mb-4 grid grid-cols-1 gap-3 xl:grid-cols-3">
        <SectionCard
          title="Occupancy & Revenue Forecast"
          subtitle="12-week dual-axis projection"
          className="xl:col-span-2"
        >
          <div className="h-[280px]">
            <ResponsiveContainer>
              <LineChart data={occRevData} margin={{ top: 6, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" unit="%" domain={[40, 100]} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }}
                  formatter={(value: number, name: string) => name === "occupancy" ? [`${value}%`, "Occupancy"] : [fmtGBP(value, { compact: true }), "Revenue"]}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line yAxisId="left" type="monotone" dataKey="occupancy" name="Occupancy" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="revenue" name="Revenue" stroke="hsl(var(--success))" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Cash Flow Forecast" subtitle="Balance vs £250k threshold">
          <div className="h-[240px]">
            <ResponsiveContainer>
              <LineChart data={cashData} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" tickFormatter={(v) => `£${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} formatter={(v: number) => fmtGBP(v, { compact: true })} />
                <ReferenceLine y={250000} stroke="hsl(var(--destructive))" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="cash" stroke="hsl(var(--info-purple))" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className={cn("mt-3 rounded-md px-3 py-2 text-[11px]", cashRisk ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success")}>
            {cashRisk ? (
              <>⚠ Cash falls to {fmtGBP(minCash, { compact: true })} — below £250k minimum threshold</>
            ) : (
              <>✓ Cash stays above £250k threshold over the forecast horizon</>
            )}
          </div>
        </SectionCard>
      </div>

      {/* Scenario panel */}
      <SectionCard
        title="Scenario Quick Test"
        subtitle="See impact of operational changes over 12 weeks"
        className="mb-4"
        action={
          <Link to="/scenarios" className="text-[12px] font-medium text-primary hover:underline">
            View Full Scenario Analysis →
          </Link>
        }
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-foreground">Scenario type</label>
            <select
              value={scenarioKey}
              onChange={(e) => setScenarioKey(e.target.value as ScenarioType)}
              className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 text-[13px] outline-none focus:border-primary"
            >
              {SCENARIOS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
            <p className="mt-3 text-[11px] text-muted-foreground">
              Formula-based projection across the 12-week horizon. Switch types to see the impact update instantly.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:col-span-3 lg:grid-cols-4">
            <ImpactCell label="Revenue" value={fmtSigned(scenario.revImpact, (n) => fmtGBP(n, { compact: true }))} pct={fmtSigned(scenario.revImpactPct * 100, (n) => `${n.toFixed(1)}%`)} positive={scenario.revImpact >= 0} />
            <ImpactCell label="Labour Cost" value={fmtSigned(scenario.labourImpact, (n) => fmtGBP(n, { compact: true }))} pct={fmtSigned(scenario.labourImpactPct * 100, (n) => `${n.toFixed(1)}%`)} positive={scenario.labourImpact <= 0} />
            <ImpactCell label="Margin" value={`${fmtSigned(scenario.marginDelta * 100, (n) => `${n.toFixed(1)}pp`)}`} pct={`new ${fmtPct(scenario.newMargin)}`} positive={scenario.marginDelta >= 0} />
            <ImpactCell label="Cash Runway" value={`${scenario.runwayWeeks.toFixed(1)} wks`} pct={`${fmtSigned(scenario.runwayDelta, (n) => `${n.toFixed(1)} wks`)}`} positive={scenario.runwayDelta >= 0} />
          </div>
        </div>
      </SectionCard>

      {/* Bottom row: Benchmark, Alerts, Insight */}
      <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <SectionCard title="Benchmarking" subtitle="vs peer group" action={<Link to="/benchmarking" className="text-[11px] text-primary hover:underline">Details →</Link>}>
          <div className="space-y-2">
            {benchmarks.cost.slice(0, 4).map((b) => {
              const diff = b.you - b.peer;
              const positive = b.lowerIsBetter ? diff <= 0 : diff >= 0;
              return (
                <div key={b.metric} className="flex items-center justify-between text-[12px]">
                  <span className="text-muted-foreground">{b.metric}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num font-semibold text-foreground">{b.unit === "%" ? `${b.you}%` : `${b.unit}${b.you}`}</span>
                    <span className={cn("hf-pill", positive ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
                      {diff >= 0 ? "+" : ""}{diff.toFixed(1)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Alerts" subtitle={`${alerts.length} active`} action={<Link to="/alerts" className="text-[11px] text-primary hover:underline">View all →</Link>}>
          <div className="space-y-3">
            {alerts.slice(0, 3).map((a) => (
              <div key={a.id} className="flex gap-2.5">
                <div className={cn(
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                  a.severity === "high" && "bg-destructive/10 text-destructive",
                  a.severity === "medium" && "bg-warning/10 text-warning",
                  a.severity === "opportunity" && "bg-success/10 text-success",
                )}>
                  {a.severity === "opportunity" ? "★" : "!"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="truncate text-[12px] font-semibold text-foreground">{a.title}</h4>
                    <Pill tone={a.severity === "high" ? "destructive" : a.severity === "medium" ? "warning" : "success"}>
                      {a.severity}
                    </Pill>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="CFO Insight" subtitle="Auto-generated weekly">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-[28px] font-bold text-foreground">66</span>
            <span className="text-[12px] text-muted-foreground">/ 100</span>
            <Pill tone="warning">Watch</Pill>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
            Revenue trajectory is healthy with summer uplift, but rising labour and energy costs are eroding margin.
            Cash falls below the £250k threshold in week 9 — a midweek promo or 5% rota tightening would restore runway by 2.4 weeks.
          </p>
          <div className="mt-3 flex items-center gap-2 border-t border-[hsl(var(--card-border))] pt-2 text-[11px] text-muted-foreground">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">SR</div>
            <span>Sam Reyes, Lead CFO Advisor</span>
            <span className="ml-auto">{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
          </div>
        </SectionCard>
      </div>

      {/* Workflow strip */}
      <SectionCard title="Workflow" subtitle="The HospitFin financial cycle">
        <div className="flex items-stretch gap-2 overflow-x-auto pb-2">
          {WORKFLOW.map((step, i) => (
            <div key={step.num} className="flex items-center gap-2">
              <Link
                to={step.route}
                className="group flex min-w-[140px] flex-col items-center gap-1 rounded-md border border-[hsl(var(--card-border))] px-3 py-2.5 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                  {step.num}
                </div>
                <step.icon className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
                <span className="text-[11px] font-semibold text-foreground">{step.label}</span>
                <span className="text-[10px] text-muted-foreground">{step.sub}</span>
              </Link>
              {i < WORKFLOW.length - 1 && <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />}
            </div>
          ))}
        </div>
      </SectionCard>
    </AppLayout>
  );
}

function ImpactCell({ label, value, pct, positive }: { label: string; value: string; pct: string; positive: boolean }) {
  return (
    <div className="rounded-md border border-[hsl(var(--card-border))] p-3">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={cn("mt-1 font-mono-num text-[16px] font-bold", positive ? "text-success" : "text-destructive")}>
        {value}
      </div>
      <div className="text-[11px] text-muted-foreground">{pct}</div>
    </div>
  );
}
