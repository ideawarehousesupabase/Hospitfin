// Hardcoded peer benchmarks
export const benchmarks = {
  cost: [
    { metric: "Labour Cost per Occ Room", you: 32.4, peer: 34.8, lowerIsBetter: true, unit: "£" },
    { metric: "Energy Cost per Avail Room", you: 9.8, peer: 8.6, lowerIsBetter: true, unit: "£" },
    { metric: "Payroll-to-Revenue Ratio", you: 21.0, peer: 19.5, lowerIsBetter: true, unit: "%" },
    { metric: "Supplier Cost / Revenue", you: 17.8, peer: 18.2, lowerIsBetter: true, unit: "%" },
    { metric: "OTA Commission Rate", you: 14.5, peer: 13.2, lowerIsBetter: true, unit: "%" },
  ],
  revenue: [
    { metric: "Occupancy Rate", you: 73.5, peer: 71.0, lowerIsBetter: false, unit: "%" },
    { metric: "RevPAR", you: 82.4, peer: 78.6, lowerIsBetter: false, unit: "£" },
    { metric: "ADR", you: 115.0, peer: 110.5, lowerIsBetter: false, unit: "£" },
    { metric: "Gross Operating Profit %", you: 28.4, peer: 30.1, lowerIsBetter: false, unit: "%" },
    { metric: "Direct Booking Share", you: 34.0, peer: 41.0, lowerIsBetter: false, unit: "%" },
  ],
  revparQuartile: { you: 82.4, top: 96.0, peer: 78.6, bottom: 62.0 },
  insights: [
    { kind: "negative" as const, text: "Energy cost per available room is 14% above peer average — review HVAC scheduling." },
    { kind: "negative" as const, text: "Direct booking share trails peers by 7 points — increase brand.com investment." },
    { kind: "positive" as const, text: "RevPAR outperforms peer average by 4.8% driven by stronger ADR discipline." },
    { kind: "positive" as const, text: "Supplier cost ratio sits 0.4 points below peer set — procurement contracts performing well." },
  ],
};
