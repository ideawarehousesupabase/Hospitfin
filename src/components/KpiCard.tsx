import { ReactNode } from "react";
import { ResponsiveContainer, LineChart, Line } from "recharts";
import { cn } from "@/lib/utils";

type Tone = "primary" | "success" | "warning" | "destructive" | "purple" | "teal";

const TONE_CLASSES: Record<Tone, { bg: string; fg: string; stroke: string }> = {
  primary: { bg: "bg-primary/10", fg: "text-primary", stroke: "hsl(var(--primary))" },
  success: { bg: "bg-success/10", fg: "text-success", stroke: "hsl(var(--success))" },
  warning: { bg: "bg-warning/10", fg: "text-warning", stroke: "hsl(var(--warning))" },
  destructive: { bg: "bg-destructive/10", fg: "text-destructive", stroke: "hsl(var(--destructive))" },
  purple: { bg: "bg-info-purple/10", fg: "text-info-purple", stroke: "hsl(var(--info-purple))" },
  teal: { bg: "bg-teal/10", fg: "text-teal", stroke: "hsl(var(--teal))" },
};

export function KpiCard({
  icon,
  tone = "primary",
  label,
  value,
  delta,
  sparkData,
}: {
  icon: ReactNode;
  tone?: Tone;
  label: string;
  value: string;
  delta?: { text: string; positive?: boolean };
  sparkData?: number[];
}) {
  const t = TONE_CLASSES[tone];
  const data = (sparkData ?? []).map((v, i) => ({ i, v }));

  return (
    <div className="hf-card flex flex-col gap-2 p-4">
      <div className="flex items-center gap-2">
        <div className={cn("flex h-[22px] w-[22px] items-center justify-center rounded-[5px]", t.bg, t.fg)}>
          {icon}
        </div>
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
      </div>
      <div className="font-mono-num text-[20px] font-bold leading-tight text-foreground">{value}</div>
      {delta && (
        <div className={cn("text-[11px] font-medium", delta.positive ? "text-success" : "text-destructive")}>
          {delta.text}
        </div>
      )}
      {data.length > 0 && (
        <div className="-mx-1 -mb-1 h-[30px]">
          <ResponsiveContainer>
            <LineChart data={data}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={t.stroke}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
