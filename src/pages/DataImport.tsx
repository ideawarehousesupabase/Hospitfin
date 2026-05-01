import { useRef, useState } from "react";
import Papa from "papaparse";
import { Upload, Download, CheckCircle2, AlertCircle, FileSpreadsheet } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard, Pill } from "@/components/SectionCard";
import { useStore } from "@/lib/store";
import type { WeekRow } from "@/lib/types";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const SOURCES = [
  { name: "RoomRaccoon PMS", status: "connected", desc: "Bookings, occupancy, ADR", lastSync: "Today, 06:12", records: 4821 },
  { name: "Xero Accounting", status: "connected", desc: "Revenue, expenses, supplier costs", lastSync: "Today, 05:55", records: 1142 },
  { name: "Payroll Data", status: "manual", desc: "Weekly labour cost upload", lastSync: "Manual upload required", records: 0 },
];

const TEMPLATE_HEADERS = ["weekStart","occupancy","revenue","adr","labour_cost","energy_cost","supplier_cost","cash_balance","bookings"];
const TEMPLATE_CSV =
  TEMPLATE_HEADERS.join(",") +
  "\n2024-01-01,72,98000,112,19500,10800,16200,580000,605\n2024-01-08,74,103000,114,20100,11200,16800,562000,621";

export default function DataImport() {
  const { ingestRows } = useStore();
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState<{ kind: "idle" | "ok" | "error"; message: string; rows?: number }>({ kind: "idle", message: "" });
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * Normalise a CSV header to the camelCase key used internally.
   * Handles: snake_case ("labour_cost"), camelCase ("labourCost"),
   * and common alternatives ("week_start" / "weekStart").
   */
  const normalizeKey = (raw: string): string => {
    const k = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
    const MAP: Record<string, string> = {
      week_start: "weekStart",
      weekstart: "weekStart",
      occupancy: "occupancy",
      revenue: "revenue",
      adr: "adr",
      labour_cost: "labourCost",
      labourcost: "labourCost",
      labor_cost: "labourCost",
      laborcost: "labourCost",
      energy_cost: "energyCost",
      energycost: "energyCost",
      supplier_cost: "supplierCost",
      suppliercost: "supplierCost",
      ota_commission: "otaCommission",
      otacommission: "otaCommission",
      cash_balance: "cashBalance",
      cashbalance: "cashBalance",
      bookings: "bookings",
    };
    return MAP[k] ?? k;
  };

  /**
   * Convert dates like "04-03-2024" (DD-MM-YYYY) or "2024-03-04" (ISO) to
   * a consistent ISO date string "YYYY-MM-DD".
   */
  const normalizeDate = (raw: string): string => {
    const trimmed = raw.trim();

    // DD-MM-YYYY or DD/MM/YYYY
    const ddmmyyyy = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (ddmmyyyy) {
      const [, dd, mm, yyyy] = ddmmyyyy;
      return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
    }

    // Already ISO (YYYY-MM-DD) — return as-is
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);

    return trimmed; // fallback
  };

  const handleFile = (file: File) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      delimiter: "", // auto-detect (handles both comma and tab)
      complete: (res) => {
        try {
          if (!res.data || res.data.length === 0) {
            throw new Error("The CSV file appears to be empty.");
          }

          const rows: WeekRow[] = res.data.map((raw, i) => {
            // Normalise every key in the row
            const r: Record<string, string> = {};
            for (const [key, value] of Object.entries(raw)) {
              r[normalizeKey(key)] = value;
            }

            const occ = parseFloat(r.occupancy);
            const rev = parseFloat(r.revenue);
            if (!r.weekStart || isNaN(occ) || isNaN(rev)) {
              throw new Error(`Row ${i + 1}: missing weekStart, occupancy, or revenue`);
            }

            return {
              weekStart: normalizeDate(r.weekStart),
              weekLabel: `W${i + 1}`,
              occupancy: occ > 1 ? occ / 100 : occ,
              revenue: rev,
              adr: parseFloat(r.adr) || 110,
              labourCost: parseFloat(r.labourCost) || rev * 0.2,
              energyCost: parseFloat(r.energyCost) || 11000,
              supplierCost: parseFloat(r.supplierCost) || 16000,
              cashBalance: parseFloat(r.cashBalance) || 0,
              bookings: parseFloat(r.bookings) || Math.round((occ > 1 ? occ / 100 : occ) * 120 * 7),
            };
          });

          if (rows.length < 4) throw new Error("Need at least 4 rows of weekly data");

          // Carry forward cash balance if missing/zero
          let lastCash = rows[0].cashBalance || 500000;
          rows.forEach((r) => {
            if (!r.cashBalance) {
              r.cashBalance = lastCash + (r.revenue - r.labourCost - r.energyCost - r.supplierCost - 32000);
            }
            lastCash = r.cashBalance;
          });

          ingestRows(rows);
          setStatus({
            kind: "ok",
            message: `Imported ${rows.length} weeks. KPIs, forecast and alerts have been recomputed.`,
            rows: rows.length,
          });
          toast({ title: "Upload successful", description: `${rows.length} weeks ingested. Dashboard refreshed.` });
        } catch (e: unknown) {
          const message = e instanceof Error ? e.message : "Failed to parse CSV";
          console.error("CSV import error:", e);
          setStatus({ kind: "error", message });
        }
      },
      error: (err) => {
        console.error("PapaParse error:", err);
        setStatus({ kind: "error", message: err.message });
      },
    });
  };

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "hospitfin-template.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout title="Data Import" subtitle="Connect sources or upload a CSV to refresh your forecast">
      <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
        {SOURCES.map((s) => (
          <div key={s.name} className="hf-card p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[13px] font-semibold text-foreground">{s.name}</h3>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{s.desc}</p>
              </div>
              <Pill tone={s.status === "connected" ? "success" : "warning"}>
                {s.status === "connected" ? "Connected" : "Manual"}
              </Pill>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[hsl(var(--card-border))] pt-3 text-[11px] text-muted-foreground">
              <span>Last sync: {s.lastSync}</span>
              <span className="font-mono-num">{s.records.toLocaleString()} rec</span>
            </div>
          </div>
        ))}
      </div>

      <SectionCard title="CSV Upload" subtitle="Drag & drop or browse · 12 weeks recommended" action={
        <button onClick={downloadTemplate} className="inline-flex items-center gap-1.5 rounded-md border border-[hsl(var(--card-border))] bg-card px-2.5 py-1.5 text-[11px] font-medium text-foreground hover:bg-secondary">
          <Download className="h-3 w-3" /> Download Template
        </button>
      }>
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault(); setDrag(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
          }}
          className={cn(
            "rounded-[10px] border-2 border-dashed px-6 py-12 text-center transition-colors",
            drag ? "border-primary bg-primary/5" : "border-[hsl(var(--card-border))] bg-secondary/40",
          )}
        >
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Upload className="h-5 w-5" />
          </div>
          <p className="text-[13px] font-semibold text-foreground">Drop your CSV here</p>
          <p className="mt-1 text-[12px] text-muted-foreground">or</p>
          <button
            onClick={() => inputRef.current?.click()}
            className="mt-2 rounded-[8px] bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Browse files
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          />
          <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
            <FileSpreadsheet className="h-3 w-3" /> Required columns: {TEMPLATE_HEADERS.join(", ")}
          </p>
        </div>

        {status.kind === "ok" && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-success/30 bg-success/5 p-3 text-[12px] text-success">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {status.message}
          </div>
        )}
        {status.kind === "error" && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-[12px] text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {status.message}
          </div>
        )}
      </SectionCard>
    </AppLayout>
  );
}
