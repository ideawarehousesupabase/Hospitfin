// Formatters
export const fmtGBP = (n: number, opts: { compact?: boolean; decimals?: number } = {}) => {
  const { compact = false, decimals = 0 } = opts;
  if (compact) {
    if (Math.abs(n) >= 1_000_000) return `£${(n / 1_000_000).toFixed(1)}M`;
    if (Math.abs(n) >= 1_000) return `£${(n / 1_000).toFixed(0)}k`;
  }
  return `£${n.toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
};

export const fmtPct = (n: number, decimals = 1) => `${(n * 100).toFixed(decimals)}%`;

export const fmtSigned = (n: number, fmt: (x: number) => string) => (n >= 0 ? `+${fmt(n)}` : fmt(n));

export const fmtNum = (n: number, decimals = 0) =>
  n.toLocaleString("en-GB", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
