// HospitFin core types
export type WeekRow = {
  weekStart: string; // ISO date Monday
  weekLabel: string; // "W1", "W2"...
  occupancy: number; // 0-1
  revenue: number;   // £
  adr: number;       // £
  labourCost: number; // £
  energyCost: number; // £
  supplierCost: number; // £
  cashBalance: number; // £
  bookings: number;
};

export type ForecastRow = {
  weekStart: string;
  weekLabel: string;
  occupancy: number;
  revenue: number;
  adr: number;
  revpar: number;
  labourCost: number;
  energyCost: number;
  supplierCost: number;
  margin: number; // 0-1
  cashBalance: number;
};

export type AlertSeverity = "high" | "medium" | "opportunity";
export type Alert = {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  timestamp: string;
  source: string;
  actionLabel: string;
  actionRoute: string;
};

export type Property = {
  id: string;
  name: string;
  type: string;
  rooms: number;
};

export type ScenarioType =
  | "occupancy"
  | "energy"
  | "labour"
  | "event"
  | "ota"
  | "cancellation";
