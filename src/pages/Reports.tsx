import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard } from "@/components/SectionCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { format, subDays } from "date-fns";

const REPORTS = [
  { id: "weekly-cfo", name: "Weekly CFO Summary", emoji: "📊", color: "primary", desc: "One-page health snapshot for the leadership team.", insight: "Revenue up 4.2% WoW, cash runway holding at 9.1 weeks. Labour drift detected in the kitchen department — review rota for week 42." },
  { id: "cash-flow", name: "Cash Flow Report", emoji: "💷", color: "purple", desc: "12-week liquidity forecast with payment schedule.", insight: "Expected dip to £242k in week 9 driven by quarterly insurance and a payroll cluster. Recommend deferring the supplier batch by 5 days." },
  { id: "labour", name: "Labour Cost Analysis", emoji: "👥", color: "warning", desc: "Department-level labour cost vs occupancy.", insight: "Front-of-house labour ratio is 19.2% (target 18%). F&B sits at 31.8% — peer median is 28.5%." },
  { id: "revenue", name: "Revenue Performance Report", emoji: "📈", color: "success", desc: "ADR, RevPAR, occupancy and channel mix.", insight: "RevPAR £82.40 — top-quartile vs peers. Direct channel share at 34% — 7 points below peer average; brand.com push recommended." },
  { id: "margin", name: "Margin & Profitability Report", emoji: "💎", color: "teal", desc: "Gross operating profit, contribution and trend.", insight: "GOP margin 28.4%, down 1.3pp vs 4-week average — energy uplift is the primary driver." },
  { id: "benchmark", name: "Benchmark Intelligence Report", emoji: "🏆", color: "destructive", desc: "Performance vs anonymised peer set.", insight: "You outperform peers on RevPAR and supplier ratio but trail on direct booking share and energy cost per available room." },
];

const COLOR_CLASS: Record<string, string> = {
  primary: "bg-primary/10 text-primary",
  purple: "bg-info-purple/10 text-info-purple",
  warning: "bg-warning/10 text-warning",
  success: "bg-success/10 text-success",
  teal: "bg-teal/10 text-teal",
  destructive: "bg-destructive/10 text-destructive",
};

export default function Reports() {
  const [open, setOpen] = useState<typeof REPORTS[number] | null>(null);

  return (
    <AppLayout title="KPIs & Reports" subtitle="Pre-built management reports">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r, i) => (
          <button
            key={r.id}
            onClick={() => setOpen(r)}
            className="hf-card group flex flex-col gap-2 p-4 text-left transition-colors hover:border-primary/40"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-md text-lg ${COLOR_CLASS[r.color]}`}>
              {r.emoji}
            </div>
            <h3 className="text-[14px] font-semibold text-foreground">{r.name}</h3>
            <p className="flex-1 text-[12px] text-muted-foreground">{r.desc}</p>
            <span className="text-[10px] text-muted-foreground">
              Last generated {format(subDays(new Date(), i), "d MMM yyyy")}
            </span>
          </button>
        ))}
      </div>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-lg">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <span className="text-2xl">{open.emoji}</span> {open.name}
                </DialogTitle>
                <DialogDescription>{open.desc}</DialogDescription>
              </DialogHeader>
              <div className="rounded-md bg-secondary p-4">
                <h4 className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Key Finding</h4>
                <p className="text-[13px] leading-relaxed text-foreground">{open.insight}</p>
              </div>
              <button className="rounded-[8px] bg-primary px-3 py-2 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90">
                Download Report
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
