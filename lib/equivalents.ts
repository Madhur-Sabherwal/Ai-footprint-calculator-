// Real-world equivalents. Sources are round-trip checkable — see /sources.
// Keep these conservative; we want defensible comparisons, not viral ones.

export type Equivalent = {
  icon: string;      // SVG path (no external deps)
  label: string;
  valuePerUnit: number;
  unit: string;
  note?: string;
};

// Water: how many Xs does N litres equal?
export const WATER_EQUIVALENTS: Equivalent[] = [
  { icon: "shower",    label: "minute of showering", valuePerUnit: 9.5,   unit: "L", note: "low-flow showerhead, ~9.5 L/min" },
  { icon: "glass",     label: "drinking glass",       valuePerUnit: 0.25,  unit: "L" },
  { icon: "bottle",    label: "500 mL water bottle",  valuePerUnit: 0.5,   unit: "L" },
  { icon: "toilet",    label: "toilet flush",         valuePerUnit: 4.8,   unit: "L", note: "dual-flush half" },
];

// Carbon: CO2-equivalent per activity
export const CARBON_EQUIVALENTS: Equivalent[] = [
  { icon: "car",       label: "km driven (petrol car)", valuePerUnit: 170,  unit: "g", note: "EU average passenger car" },
  { icon: "coffee",    label: "cup of coffee",          valuePerUnit: 21,   unit: "g", note: "embodied + brewing" },
  { icon: "email",     label: "email sent with attachment", valuePerUnit: 50, unit: "g" },
  { icon: "flight",    label: "km flown (economy)",     valuePerUnit: 90,   unit: "g", note: "short-haul per passenger" },
];

// Energy: kWh equivalents
export const ENERGY_EQUIVALENTS: Equivalent[] = [
  { icon: "phone",     label: "phone charge",         valuePerUnit: 0.012, unit: "kWh" },
  { icon: "bulb",      label: "hour of LED bulb",     valuePerUnit: 0.010, unit: "kWh", note: "10 W bulb" },
  { icon: "kettle",    label: "kettle boil",          valuePerUnit: 0.11,  unit: "kWh", note: "1 L water" },
  { icon: "laptop",    label: "hour of laptop use",   valuePerUnit: 0.05,  unit: "kWh" },
];

export function pickBestEquivalent(
  value: number,
  candidates: Equivalent[],
): { eq: Equivalent; count: number } {
  // Pick the candidate where "count" sits in a readable range (0.5–999)
  let best = candidates[0];
  let bestScore = -Infinity;
  let bestCount = value / best.valuePerUnit;

  for (const c of candidates) {
    const count = value / c.valuePerUnit;
    // Score: how close to a "nice" magnitude (ideally 1-100)
    let score = 0;
    if (count >= 0.5 && count <= 5) score = 3;
    else if (count > 5 && count <= 50) score = 4;
    else if (count > 50 && count <= 500) score = 2;
    else if (count > 0.1 && count < 0.5) score = 1;
    else score = 0;

    if (score > bestScore) {
      bestScore = score;
      best = c;
      bestCount = count;
    }
  }
  return { eq: best, count: bestCount };
}

// Minimal inline SVGs keyed by name — no external icon library
export const ICON_PATHS: Record<string, string> = {
  shower:  "M12 2v4M8 6h8M9 6c-2 3-4 6-4 9a7 7 0 0014 0c0-3-2-6-4-9M10 15h.01M14 15h.01M12 18h.01",
  glass:   "M7 3h10l-1 18H8L7 3zM7 8h10",
  bottle:  "M10 2h4v3l1 1v14a2 2 0 01-2 2h-2a2 2 0 01-2-2V6l1-1V2z",
  toilet:  "M5 4h14v7H5zM6 11l1 9h10l1-9",
  car:     "M3 12l2-5h14l2 5v6H3v-6zM7 16a1 1 0 100-2 1 1 0 000 2zM17 16a1 1 0 100-2 1 1 0 000 2z",
  coffee:  "M5 8h10v8a4 4 0 01-4 4H9a4 4 0 01-4-4V8zM15 10h2a2 2 0 010 4h-2M8 3c-.5 1 .5 2 0 3M12 3c-.5 1 .5 2 0 3",
  email:   "M3 6l9 7 9-7M3 6h18v12H3V6z",
  flight:  "M2 12l8-2 4-8 2 1-2 7 6-1 1 2-7 3v5l-2 1-2-5H5l-1 2-2-1 2-4z",
  phone:   "M7 2h10v20H7V2zM10 18h4",
  bulb:    "M9 18h6M10 21h4M12 2a6 6 0 016 6c0 2-1 4-3 5v3H9v-3c-2-1-3-3-3-5a6 6 0 016-6z",
  kettle:  "M5 10h14l-1 9H6l-1-9zM8 10V7a2 2 0 012-2h4a2 2 0 012 2v3M18 12l3-2",
  laptop:  "M4 6h16v10H4V6zM2 18h20l-1 2H3l-1-2z",
};
