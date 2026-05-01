import { createContext, useContext, useEffect, useMemo, useState, ReactNode, useCallback } from "react";
import type { WeekRow, ForecastRow, Alert, Property } from "./types";
import { generateSeedHistory } from "./seed";
import { computeKpis, generateAlerts, generateForecast } from "./engine";

const STORAGE_KEY = "hospitfin.v1";

type StoreState = {
  properties: Property[];
  activePropertyId: string;
  history: WeekRow[];
  forecast: ForecastRow[];
  alerts: Alert[];
  lastUploadAt?: string;
};

type StoreContextValue = StoreState & {
  kpis: ReturnType<typeof computeKpis>;
  setActiveProperty: (id: string) => void;
  rerunForecast: () => void;
  ingestRows: (rows: WeekRow[]) => void;
};

const DEFAULT_PROPS: Property[] = [
  { id: "seaview", name: "The Seaview Hotel", type: "Boutique Hotel", rooms: 120 },
  { id: "harbourside", name: "Harbourside Suites", type: "Mid-size Hotel", rooms: 86 },
];

function bootstrap(): StoreState {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { return JSON.parse(raw) as StoreState; } catch {}
    }
  }
  const history = generateSeedHistory();
  const forecast = generateForecast(history);
  const alerts = generateAlerts(history, forecast);
  return {
    properties: DEFAULT_PROPS,
    activePropertyId: DEFAULT_PROPS[0].id,
    history,
    forecast,
    alerts,
  };
}

const StoreCtx = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(() => bootstrap());

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  const setActiveProperty = useCallback((id: string) => {
    setState((s) => ({ ...s, activePropertyId: id }));
  }, []);

  const rerunForecast = useCallback(() => {
    setState((s) => {
      const forecast = generateForecast(s.history);
      const alerts = generateAlerts(s.history, forecast);
      return { ...s, forecast, alerts };
    });
  }, []);

  const ingestRows = useCallback((rows: WeekRow[]) => {
    setState((s) => {
      const history = rows.length >= 8 ? rows : [...s.history.slice(-(12 - rows.length)), ...rows];
      const forecast = generateForecast(history);
      const alerts = generateAlerts(history, forecast);
      return { ...s, history, forecast, alerts, lastUploadAt: new Date().toISOString() };
    });
  }, []);

  const kpis = useMemo(() => computeKpis(state.history, state.forecast), [state.history, state.forecast]);

  const value: StoreContextValue = { ...state, kpis, setActiveProperty, rerunForecast, ingestRows };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore outside StoreProvider");
  return ctx;
}

export function useActiveProperty() {
  const { properties, activePropertyId } = useStore();
  return properties.find((p) => p.id === activePropertyId) ?? properties[0];
}

export function resetStore() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
}
