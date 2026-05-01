import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, ArrowUpRight, AlertOctagon, AlertTriangle, Sparkles } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard, Pill } from "@/components/SectionCard";
import { useStore } from "@/lib/store";
import type { Alert, AlertSeverity } from "@/lib/types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const FILTERS: { value: "all" | AlertSeverity; label: string }[] = [
  { value: "all", label: "All severities" },
  { value: "high", label: "High only" },
  { value: "medium", label: "Medium only" },
  { value: "opportunity", label: "Opportunities" },
];

function iconFor(sev: AlertSeverity) {
  if (sev === "high") return AlertOctagon;
  if (sev === "medium") return AlertTriangle;
  return Sparkles;
}

export default function Alerts() {
  const { alerts } = useStore();
  const [filter, setFilter] = useState<typeof FILTERS[number]["value"]>("all");

  const filtered = useMemo(
    () => filter === "all" ? alerts : alerts.filter((a) => a.severity === filter),
    [alerts, filter],
  );

  return (
    <AppLayout title="Alerts" subtitle="Active financial risk and opportunity notifications">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-muted-foreground" />
          <span className="text-[13px] font-semibold text-foreground">{alerts.length} active alerts</span>
          <Pill tone="destructive">{alerts.filter((a) => a.severity === "high").length} high</Pill>
          <Pill tone="warning">{alerts.filter((a) => a.severity === "medium").length} medium</Pill>
          <Pill tone="success">{alerts.filter((a) => a.severity === "opportunity").length} opportunities</Pill>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof FILTERS[number]["value"])}
          className="rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-1.5 text-[12px] outline-none focus:border-primary"
        >
          {FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((a) => <AlertItem key={a.id} alert={a} />)}
        {filtered.length === 0 && (
          <div className="hf-card p-8 text-center text-[13px] text-muted-foreground">
            No alerts match this filter.
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function AlertItem({ alert }: { alert: Alert }) {
  const Icon = iconFor(alert.severity);
  const toneClass = alert.severity === "high" ? "bg-destructive/10 text-destructive" : alert.severity === "medium" ? "bg-warning/10 text-warning" : "bg-success/10 text-success";
  return (
    <div className="hf-card flex items-start gap-3 p-4">
      <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-md", toneClass)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[14px] font-semibold text-foreground">{alert.title}</h3>
          <Pill tone={alert.severity === "high" ? "destructive" : alert.severity === "medium" ? "warning" : "success"}>{alert.severity}</Pill>
          <span className="text-[11px] text-muted-foreground">· {format(new Date(alert.timestamp), "d MMM, HH:mm")}</span>
          <span className="text-[11px] text-muted-foreground">· {alert.source}</span>
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{alert.description}</p>
        <Link to={alert.actionRoute} className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
          {alert.actionLabel} <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
