import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, TrendingUp, FlaskConical, Wallet, Bell,
  BarChart3, FileText, Upload, GitBranch, HelpCircle, X,
} from "lucide-react";
import { HospitFinLogo } from "./HospitFinLogo";
import { useStore, useActiveProperty } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/forecasting", label: "Forecasting", icon: TrendingUp },
  { to: "/scenarios", label: "Scenario Modelling", icon: FlaskConical },
  { to: "/cash-flow", label: "Cash Flow", icon: Wallet },
  { to: "/alerts", label: "Alerts", icon: Bell, badge: true },
  { to: "/benchmarking", label: "Benchmarking", icon: BarChart3 },
  { to: "/reports", label: "KPIs & Reports", icon: FileText },
  { to: "/data-import", label: "Data Import", icon: Upload },
  { to: "/mappings", label: "Mappings", icon: GitBranch },
];

export function AppSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const property = useActiveProperty();
  const { alerts } = useStore();
  const location = useLocation();
  const alertCount = alerts.length;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/40 lg:hidden transition-opacity",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[200px] flex-col bg-sidebar text-sidebar-foreground transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <HospitFinLogo />
          <button
            onClick={onClose}
            className="rounded p-1 text-sidebar-muted hover:text-sidebar-foreground lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Property card */}
        <div className="mx-3 mb-4 rounded-[10px] bg-sidebar-secondary p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md hf-hotel-thumb text-base">
              🏨
            </div>
            <div className="min-w-0">
              <div className="truncate text-[12px] font-semibold text-sidebar-foreground">
                {property.name}
              </div>
              <div className="truncate text-[10px] text-sidebar-muted">
                {property.type} · {property.rooms} rooms
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2">
          <ul className="space-y-0.5">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    onClick={onClose}
                    className={cn(
                      "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors",
                      active
                        ? "bg-sidebar-accent text-sidebar-foreground"
                        : "text-sidebar-muted hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", active && "text-primary")} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && alertCount > 0 && (
                      <span className="hf-pill bg-destructive text-destructive-foreground">
                        {alertCount}
                      </span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="px-3 py-3">
          <button className="flex w-full items-center gap-2 rounded-md bg-sidebar-secondary px-2.5 py-2 text-[12px] text-sidebar-muted hover:text-sidebar-foreground">
            <HelpCircle className="h-4 w-4" />
            Help & support
          </button>
        </div>
      </aside>
    </>
  );
}
