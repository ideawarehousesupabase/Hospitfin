import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionCard({
  title,
  subtitle,
  action,
  className,
  children,
  bodyClassName,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("hf-card flex flex-col", className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-[hsl(var(--card-border))] px-4 py-3">
          <div className="min-w-0">
            {title && <h2 className="text-[14px] font-semibold leading-tight text-foreground">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[12px] text-muted-foreground">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn("flex-1 p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Pill({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "success" | "warning" | "destructive" | "primary" | "purple";
  children: ReactNode;
}) {
  const map: Record<string, string> = {
    neutral: "bg-secondary text-foreground",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    destructive: "bg-destructive/10 text-destructive",
    primary: "bg-primary/10 text-primary",
    purple: "bg-info-purple/10 text-info-purple",
  };
  return <span className={cn("hf-pill", map[tone])}>{children}</span>;
}
