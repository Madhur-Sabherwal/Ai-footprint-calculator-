// All preset values are grounded in public research. Every default has a cited source.
// See /sources for references. Numbers are midpoints; ranges are shown where relevant.

export type ModelPreset = {
  id: string;
  label: string;
  description: string;
  whPerPrompt: number;         // energy per query, Wh
  mlPerPrompt: number;         // direct cooling water per query, mL
  note: string;
  source: string;
};

// Order from lightest to heaviest.
// Note: water numbers are deliberately small — OpenAI's own 2025 disclosure
// puts water per query at ~0.32 mL (0.000085 gallons), orders of magnitude
// below the 30 mL Ren et al. 2023 figure circulated in earlier discourse.
export const MODEL_PRESETS: ModelPreset[] = [
  {
    id: "nano",
    label: "Nano / Haiku tier",
    description: "Small models, short answers",
    whPerPrompt: 0.15,
    mlPerPrompt: 0.15,
    note: "Roughly GPT-4.1-nano scale; ~0.0005 kWh per long prompt measured by Jehham et al. 2025.",
    source: "jehham-2025",
  },
  {
    id: "standard",
    label: "Standard chat",
    description: "GPT-4o / Claude Sonnet class, typical Q&A",
    whPerPrompt: 0.34,
    mlPerPrompt: 0.32,
    note: "OpenAI's own 2025 disclosure: ~0.34 Wh and ~0.000085 gallons per query. Aligns with Epoch AI 2025.",
    source: "openai-2025",
  },
  {
    id: "long-context",
    label: "Long context",
    description: "Large inputs / long outputs",
    whPerPrompt: 2.5,
    mlPerPrompt: 1.5,
    note: "Longer sequences scale roughly linearly with output tokens. Midpoint of ~1–4 Wh range.",
    source: "epoch-2025",
  },
  {
    id: "reasoning",
    label: "Reasoning model",
    description: "o-series / GPT-5 / extended thinking",
    whPerPrompt: 18.9,
    mlPerPrompt: 8.0,
    note: "University of Rhode Island AI lab: GPT-5 averages ~18.9 Wh per medium prompt (range 2–45 Wh).",
    source: "uri-2025",
  },
  {
    id: "agent",
    label: "Agent / Deep Research",
    description: "Multi-step, tool-using, research-grade",
    whPerPrompt: 80,
    mlPerPrompt: 30,
    note: "Agent runs chain many model calls. Rough order-of-magnitude only.",
    source: "epoch-2025",
  },
];

export type RegionPreset = {
  id: string;
  label: string;
  gridIntensity: number;       // gCO2/kWh, location-based
  waterPerKwh: number;         // L/kWh, thermoelectric + hydro consumptive
  note: string;
  source: string;
};

// Grid intensity: IEA Emission Factors 2025 and national statistical offices.
// Water-per-kWh: USGS / IEA ranges; varies enormously by generation tech.
export const REGION_PRESETS: RegionPreset[] = [
  { id: "global-avg", label: "Global average",        gridIntensity: 480, waterPerKwh: 1.4, note: "IEA 2024 world average for electricity sector.", source: "iea-2025" },
  { id: "au-nem",     label: "Australia (NEM avg)",   gridIntensity: 560, waterPerKwh: 1.8, note: "National Electricity Market; coal-heavy, decarbonising.", source: "aemo-2024" },
  { id: "au-wa",      label: "Australia (WA / SWIS)", gridIntensity: 640, waterPerKwh: 1.8, note: "South West Interconnected System; separate from NEM, still coal-heavy.", source: "aemo-2024" },
  { id: "au-sa",      label: "Australia (SA)",        gridIntensity: 230, waterPerKwh: 0.9, note: "Wind + solar dominant since coal closures (2015–16).", source: "aemo-2024" },
  { id: "au-vic",     label: "Australia (VIC)",       gridIntensity: 740, waterPerKwh: 2.1, note: "Brown-coal heavy; the dirtiest state grid.", source: "aemo-2024" },
  { id: "us-avg",     label: "United States (avg)",   gridIntensity: 370, waterPerKwh: 1.8, note: "EIA 2023 average emission rate.", source: "eia-2024" },
  { id: "us-ca",      label: "United States (CA)",    gridIntensity: 230, waterPerKwh: 0.6, note: "CAISO; high renewables penetration.", source: "caiso-2024" },
  { id: "uk",         label: "United Kingdom",        gridIntensity: 180, waterPerKwh: 1.1, note: "Wind-heavy; record lows in 2024.", source: "neso-2024" },
  { id: "eu27",       label: "European Union (27)",   gridIntensity: 230, waterPerKwh: 1.2, note: "EEA 2023 average.", source: "eea-2024" },
  { id: "france",     label: "France",                gridIntensity: 55,  waterPerKwh: 2.8, note: "Nuclear-dominant; low carbon, high cooling water.", source: "rte-2024" },
  { id: "iceland",    label: "Iceland",               gridIntensity: 10,  waterPerKwh: 0.1, note: "Near-100% geothermal + hydro.", source: "iea-2025" },
  { id: "india",      label: "India",                 gridIntensity: 700, waterPerKwh: 3.1, note: "Coal-dominant; high consumptive water at plants.", source: "cea-2024" },
  { id: "germany",    label: "Germany",               gridIntensity: 340, waterPerKwh: 1.2, note: "Post-coal-exit trajectory; still some lignite.", source: "agora-2024" },
  { id: "custom",     label: "Custom",                gridIntensity: 400, waterPerKwh: 0.0, note: "Enter your own values.", source: "" },
];

// Usage intensity presets — now keyed to prompts/day only.
// Model class handles the energy/water-per-prompt side.
export type UsagePreset = {
  id: string;
  label: string;
  promptsPerDay: number;
};

export const USAGE_PRESETS: UsagePreset[] = [
  { id: "light",   label: "Light",      promptsPerDay: 10 },
  { id: "typical", label: "Typical",    promptsPerDay: 40 },
  { id: "heavy",   label: "Heavy",      promptsPerDay: 120 },
  { id: "power",   label: "Power user", promptsPerDay: 400 },
];
