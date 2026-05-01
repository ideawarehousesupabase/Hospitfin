import { ArrowRight } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { SectionCard } from "@/components/SectionCard";

const MAPPINGS = [
  { from: "Room Revenue", to: "Revenue Forecast", system: "RoomRaccoon" },
  { from: "OTA Bookings", to: "Commission Cost & Net Revenue", system: "RoomRaccoon" },
  { from: "Direct Bookings", to: "Net Revenue (full margin)", system: "RoomRaccoon" },
  { from: "F&B Sales", to: "Revenue Forecast (Ancillary)", system: "Xero" },
  { from: "Payroll", to: "Labour Cost", system: "Manual CSV" },
  { from: "Energy Bills", to: "Operating Costs (Energy)", system: "Xero" },
  { from: "Supplier Invoices", to: "Operating Costs (Supplier)", system: "Xero" },
  { from: "Loan Repayments", to: "Cash Flow Outflows", system: "Xero" },
  { from: "Card Receipts", to: "Cash Position", system: "Xero" },
  { from: "Cancellations", to: "Net Revenue (deduction)", system: "RoomRaccoon" },
];

export default function Mappings() {
  return (
    <AppLayout title="Mappings" subtitle="How source fields map to financial categories">
      <SectionCard title="Hotel-Finance Field Mappings" subtitle="Static reference · maintained by your CFO advisor">
        <ul className="divide-y divide-[hsl(var(--card-border))]">
          {MAPPINGS.map((m) => (
            <li key={m.from} className="grid grid-cols-1 items-center gap-2 py-3 sm:grid-cols-[1fr_auto_1fr_auto]">
              <div>
                <div className="text-[13px] font-semibold text-foreground">{m.from}</div>
                <div className="text-[11px] text-muted-foreground">Source: {m.system}</div>
              </div>
              <ArrowRight className="hidden h-4 w-4 text-muted-foreground sm:block" />
              <div className="text-[13px] text-foreground">{m.to}</div>
              <span className="hf-pill bg-success/10 text-success justify-self-start sm:justify-self-end">Active</span>
            </li>
          ))}
        </ul>
      </SectionCard>
    </AppLayout>
  );
}
