import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard } from "@/components/SectionCard";
import { benchmarks } from "@/lib/benchmarks";
import { cn } from "@/lib/utils";

export default function Benchmarking() {
  const revparData = [
    { label: "Top Quartile", value: benchmarks.revparQuartile.top, color: "hsl(var(--success))" },
    { label: "Your Hotel", value: benchmarks.revparQuartile.you, color: "hsl(var(--primary))" },
    { label: "Peer Average", value: benchmarks.revparQuartile.peer, color: "hsl(var(--muted-foreground))" },
    { label: "Bottom Quartile", value: benchmarks.revparQuartile.bottom, color: "hsl(var(--destructive))" },
  ];

  return (
    <AppLayout title="Benchmarking" subtitle="Anonymised peer set · 50–200 room boutique segment">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <SectionCard title="Cost Benchmarks">
          <BenchTable rows={benchmarks.cost} />
        </SectionCard>
        <SectionCard title="Revenue Benchmarks">
          <BenchTable rows={benchmarks.revenue} />
        </SectionCard>

        <SectionCard title="RevPAR vs Peer Group" subtitle="Quartile positioning">
          <div className="h-[260px]">
            <ResponsiveContainer>
              <BarChart data={revparData} layout="vertical" margin={{ top: 6, right: 16, left: 16, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => `£${v}`} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                <YAxis type="category" dataKey="label" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" width={100} />
                <Tooltip formatter={(v: number) => `£${v.toFixed(2)}`} contentStyle={{ fontSize: 12, border: "1px solid hsl(var(--card-border))", borderRadius: 8 }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {revparData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Key Insights">
          <ul className="space-y-2.5">
            {benchmarks.insights.map((ins, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[12px]">
                <span className={cn(
                  "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                  ins.kind === "negative" ? "bg-destructive" : "bg-success",
                )} />
                <span className="text-foreground">{ins.text}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </AppLayout>
  );
}

function BenchTable({ rows }: { rows: typeof benchmarks.cost }) {
  return (
    <table className="w-full text-[12px]">
      <thead className="text-muted-foreground">
        <tr>
          <th className="pb-2 text-left font-medium">Metric</th>
          <th className="pb-2 text-right font-medium">You</th>
          <th className="pb-2 text-right font-medium">Peer</th>
          <th className="pb-2 text-right font-medium">Diff</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const diff = r.you - r.peer;
          const positive = r.lowerIsBetter ? diff <= 0 : diff >= 0;
          return (
            <tr key={r.metric} className="border-t border-[hsl(var(--card-border))]">
              <td className="py-2 text-foreground">{r.metric}</td>
              <td className="py-2 text-right font-mono-num font-semibold text-foreground">{r.unit === "%" ? `${r.you}%` : `${r.unit}${r.you}`}</td>
              <td className="py-2 text-right font-mono-num text-muted-foreground">{r.unit === "%" ? `${r.peer}%` : `${r.unit}${r.peer}`}</td>
              <td className={cn("py-2 text-right font-mono-num font-semibold", positive ? "text-success" : "text-destructive")}>
                {diff >= 0 ? "+" : ""}{diff.toFixed(1)}{r.unit === "%" ? "pp" : ""}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
