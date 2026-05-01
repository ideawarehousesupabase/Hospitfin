import { Menu, Search, Settings, ChevronDown } from "lucide-react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";

export function TopBar({ title, subtitle, onOpenSidebar }: { title: string; subtitle?: string; onOpenSidebar: () => void }) {
  const { properties, activePropertyId, setActiveProperty } = useStore();
  const { user, logout } = useAuth();
  const initials = (user?.name ?? "U").split(" ").map((s) => s[0]).join("").slice(0, 2);

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-[hsl(var(--card-border))] bg-background/90 px-4 py-3 backdrop-blur lg:px-6">
      <button
        onClick={onOpenSidebar}
        className="rounded-md p-2 text-muted-foreground hover:bg-secondary lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[18px] font-semibold leading-tight text-foreground">{title}</h1>
        {subtitle && <p className="truncate text-[12px] text-muted-foreground">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        <select
          value={activePropertyId}
          onChange={(e) => setActiveProperty(e.target.value)}
          className="hidden rounded-md border border-[hsl(var(--card-border))] bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground md:block"
        >
          {properties.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <button className="hidden items-center gap-1.5 rounded-md border border-[hsl(var(--card-border))] bg-card px-2.5 py-1.5 text-[12px] text-foreground md:flex">
          Next 12 Weeks
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>

        <div className="hidden items-center gap-2 rounded-md border border-[hsl(var(--card-border))] bg-card px-2.5 py-1.5 lg:flex">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            placeholder="Search…"
            className="w-32 bg-transparent text-[12px] outline-none placeholder:text-muted-foreground"
          />
        </div>

        <button className="rounded-md border border-[hsl(var(--card-border))] bg-card p-1.5 text-muted-foreground hover:text-foreground" aria-label="Settings">
          <Settings className="h-4 w-4" />
        </button>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-md border border-[hsl(var(--card-border))] bg-card pl-1 pr-2 py-1"
          title="Click to log out"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-[12px] font-semibold leading-tight">{user?.name}</div>
            <div className="text-[10px] leading-tight text-muted-foreground">{user?.role}</div>
          </div>
        </button>
      </div>
    </header>
  );
}
