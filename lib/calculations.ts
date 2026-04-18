// Pure calculation layer. No React, no DOM. Easy to unit-test.

export type Inputs = {
  promptsPerDay: number;
  daysPerMonth: number;
  whPerPrompt: number;
  mlPerPrompt: number;
  pue: number;
  gridIntensity: number; // gCO2/kWh
  waterPerKwh: number;   // L/kWh (upstream at power plant)
};

export type Results = {
  // Energy
  kWhDay: number;
  kWhMonth: number;
  kWhYear: number;
  // CO2
  co2gDay: number;
  co2kgMonth: number;
  co2kgYear: number;
  // Water — broken down
  directWaterLDay: number;
  directWaterLMonth: number;
  powerWaterLDay: number;
  powerWaterLMonth: number;
  totalWaterLDay: number;
  totalWaterLMonth: number;
  totalWaterLYear: number;
  // Share of water from direct cooling (0-1)
  directWaterShare: number;
};

export function calculate(i: Inputs): Results {
  const promptsPerMonth = i.promptsPerDay * i.daysPerMonth;
  const promptsPerYear = i.promptsPerDay * 365;

  // Energy with PUE overhead
  const kWhDay = (i.promptsPerDay * i.whPerPrompt * i.pue) / 1000;
  const kWhMonth = (promptsPerMonth * i.whPerPrompt * i.pue) / 1000;
  const kWhYear = (promptsPerYear * i.whPerPrompt * i.pue) / 1000;

  // Emissions
  const co2gDay = kWhDay * i.gridIntensity;
  const co2kgMonth = (kWhMonth * i.gridIntensity) / 1000;
  const co2kgYear = (kWhYear * i.gridIntensity) / 1000;

  // Water — two streams
  const directWaterLDay = (i.promptsPerDay * i.mlPerPrompt) / 1000;
  const directWaterLMonth = (promptsPerMonth * i.mlPerPrompt) / 1000;
  const powerWaterLDay = kWhDay * i.waterPerKwh;
  const powerWaterLMonth = kWhMonth * i.waterPerKwh;

  const totalWaterLDay = directWaterLDay + powerWaterLDay;
  const totalWaterLMonth = directWaterLMonth + powerWaterLMonth;
  const totalWaterLYear =
    (promptsPerYear * i.mlPerPrompt) / 1000 + kWhYear * i.waterPerKwh;

  const directWaterShare =
    totalWaterLDay > 0 ? directWaterLDay / totalWaterLDay : 0;

  return {
    kWhDay,
    kWhMonth,
    kWhYear,
    co2gDay,
    co2kgMonth,
    co2kgYear,
    directWaterLDay,
    directWaterLMonth,
    powerWaterLDay,
    powerWaterLMonth,
    totalWaterLDay,
    totalWaterLMonth,
    totalWaterLYear,
    directWaterShare,
  };
}

// Sensitivity band: recompute at -50%, nominal, +100% of the "squishy" inputs.
// Energy/water per prompt and grid intensity are the three biggest drivers.
export type Band = { low: Results; mid: Results; high: Results };

export function sensitivityBand(i: Inputs): Band {
  const scale = (factor: number): Inputs => ({
    ...i,
    whPerPrompt: i.whPerPrompt * factor,
    mlPerPrompt: i.mlPerPrompt * factor,
    // Grid is less uncertain; scale by smaller amount
    gridIntensity: i.gridIntensity * (1 + (factor - 1) * 0.4),
  });
  return {
    low: calculate(scale(0.5)),
    mid: calculate(i),
    high: calculate(scale(2.0)),
  };
}

// Format helpers
export function fmtNum(n: number, digits = 2): string {
  if (!isFinite(n)) return "—";
  if (n === 0) return "0";
  if (Math.abs(n) < 0.01) return n.toExponential(1);
  if (Math.abs(n) >= 1000) return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  return n.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

export function fmtCompact(n: number): string {
  if (!isFinite(n)) return "—";
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return fmtNum(n, 1);
}
