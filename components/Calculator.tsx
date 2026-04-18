"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  calculate,
  sensitivityBand,
  fmtNum,
  type Inputs,
} from "@/lib/calculations";
import {
  MODEL_PRESETS,
  REGION_PRESETS,
  USAGE_PRESETS,
} from "@/lib/presets";
import {
  WATER_EQUIVALENTS,
  CARBON_EQUIVALENTS,
  ENERGY_EQUIVALENTS,
  pickBestEquivalent,
  ICON_PATHS,
  type Equivalent,
} from "@/lib/equivalents";
import { Chart } from "./Chart";

const DEFAULT_INPUTS: Inputs = {
  promptsPerDay: 40,
  daysPerMonth: 30,
  whPerPrompt: 0.34,
  mlPerPrompt: 0.32,
  pue: 1.3,
  gridIntensity: 480,
  waterPerKwh: 1.4,
};

const STATE_KEY = "ai-footprint-v2";

// URL (de)serialization — short keys to keep URLs tidy
const URL_KEYS: Record<keyof Inputs, string> = {
  promptsPerDay: "p",
  daysPerMonth: "d",
  whPerPrompt: "w",
  mlPerPrompt: "m",
  pue: "u",
  gridIntensity: "g",
  waterPerKwh: "k",
};

function encodeState(i: Inputs): string {
  const params = new URLSearchParams();
  for (const [key, shortKey] of Object.entries(URL_KEYS)) {
    params.set(shortKey, String(i[key as keyof Inputs]));
  }
  return params.toString();
}

function decodeState(search: string): Partial<Inputs> | null {
  const params = new URLSearchParams(search);
  if ([...params.keys()].length === 0) return null;
  const out: Partial<Inputs> = {};
  for (const [key, shortKey] of Object.entries(URL_KEYS)) {
    const v = params.get(shortKey);
    if (v !== null) {
      const num = parseFloat(v);
      if (!isNaN(num)) out[key as keyof Inputs] = num;
    }
  }
  return out;
}

export function Calculator() {
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const [modelId, setModelId] = useState("standard");
  const [regionId, setRegionId] = useState("global-avg");
  const [copied, setCopied] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Load state: URL first, then localStorage
  useEffect(() => {
    const urlState = decodeState(window.location.search);
    if (urlState) {
      setInputs((prev) => ({ ...prev, ...urlState }));
      return;
    }
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.inputs) setInputs((prev) => ({ ...prev, ...parsed.inputs }));
        if (parsed.modelId) setModelId(parsed.modelId);
        if (parsed.regionId) setRegionId(parsed.regionId);
      }
    } catch {
      // ignore
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STATE_KEY,
        JSON.stringify({ inputs, modelId, regionId }),
      );
    } catch {
      // ignore
    }
  }, [inputs, modelId, regionId]);

  const results = useMemo(() => calculate(inputs), [inputs]);
  const band = useMemo(() => sensitivityBand(inputs), [inputs]);

  const setField = useCallback((key: keyof Inputs, value: number) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const applyModel = (id: string) => {
    const m = MODEL_PRESETS.find((p) => p.id === id);
    if (!m) return;
    setModelId(id);
    setInputs((prev) => ({
      ...prev,
      whPerPrompt: m.whPerPrompt,
      mlPerPrompt: m.mlPerPrompt,
    }));
  };

  const applyRegion = (id: string) => {
    const r = REGION_PRESETS.find((p) => p.id === id);
    if (!r) return;
    setRegionId(id);
    if (id !== "custom") {
      setInputs((prev) => ({
        ...prev,
        gridIntensity: r.gridIntensity,
        waterPerKwh: r.waterPerKwh,
      }));
    }
  };

  const applyUsage = (promptsPerDay: number) => {
    setField("promptsPerDay", promptsPerDay);
  };

  const reset = () => {
    setInputs(DEFAULT_INPUTS);
    setModelId("standard");
    setRegionId("global-avg");
    try {
      localStorage.removeItem(STATE_KEY);
      history.replaceState(null, "", window.location.pathname);
    } catch {
      // ignore
    }
  };

  const copyShareLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}?${encodeState(inputs)}`;
    try {
      await navigator.clipboard.writeText(url);
      history.replaceState(null, "", `?${encodeState(inputs)}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const exportCsv = () => {
    const rows: Array<[string, string | number, string]> = [
      ["Metric", "Value", "Unit"],
      ["Prompts per day", inputs.promptsPerDay, "prompts"],
      ["Days per month", inputs.daysPerMonth, "days"],
      ["Energy per prompt", inputs.whPerPrompt, "Wh"],
      ["Water per prompt", inputs.mlPerPrompt, "mL"],
      ["PUE", inputs.pue, "ratio"],
      ["Grid intensity", inputs.gridIntensity, "gCO2/kWh"],
      ["Upstream water", inputs.waterPerKwh, "L/kWh"],
      ["Model class", MODEL_PRESETS.find((p) => p.id === modelId)?.label ?? "—", ""],
      ["Region", REGION_PRESETS.find((p) => p.id === regionId)?.label ?? "—", ""],
      ["Energy (day)", results.kWhDay.toFixed(4), "kWh"],
      ["Energy (month)", results.kWhMonth.toFixed(4), "kWh"],
      ["Energy (year)", results.kWhYear.toFixed(4), "kWh"],
      ["CO2 (day)", results.co2gDay.toFixed(1), "g"],
      ["CO2 (month)", results.co2kgMonth.toFixed(3), "kg"],
      ["CO2 (year)", results.co2kgYear.toFixed(2), "kg"],
      ["Water direct (day)", results.directWaterLDay.toFixed(4), "L"],
      ["Water upstream (day)", results.powerWaterLDay.toFixed(4), "L"],
      ["Water total (day)", results.totalWaterLDay.toFixed(4), "L"],
      ["Water total (month)", results.totalWaterLMonth.toFixed(3), "L"],
      ["Water total (year)", results.totalWaterLYear.toFixed(2), "L"],
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-footprint.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-12 md:py-20">
      {/* HERO */}
      <section className="grid md:grid-cols-12 gap-8 mb-16 md:mb-24">
        <div className="md:col-span-8">
          <div className="micro-label mb-5 text-water">
            <span className="inline-block w-8 h-px bg-water align-middle mr-2" />
            Research-grade · Order-of-magnitude
          </div>
          <h1 className="font-display font-light text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight text-ink-50 mb-6">
            The <em className="italic text-water">water</em> and{" "}
            <em className="italic text-carbon">carbon</em> cost of talking to AI.
          </h1>
          <p className="text-ink-300 text-lg max-w-2xl leading-relaxed">
            Every AI prompt runs on GPUs in a data centre that consumes
            electricity and cooling water. The numbers quoted in headlines vary
            by a factor of 100. This calculator puts every assumption on the
            table — swap in your own values, keep the math auditable.
          </p>
        </div>
        <div className="md:col-span-4 md:border-l md:border-ink-800 md:pl-8 flex flex-col justify-end">
          <div className="micro-label mb-3">Key numbers · today</div>
          <div className="space-y-3 font-mono text-sm">
            <KeyNumber
              label="Daily water"
              value={fmtNum(results.totalWaterLDay, 3)}
              unit="L"
              color="water"
            />
            <KeyNumber
              label="Daily CO₂"
              value={fmtNum(results.co2gDay, 1)}
              unit="g"
              color="carbon"
            />
            <KeyNumber
              label="Daily energy"
              value={fmtNum(results.kWhDay, 3)}
              unit="kWh"
              color="energy"
            />
          </div>
        </div>
      </section>

      {/* MAIN GRID */}
      <section className="grid lg:grid-cols-12 gap-10">
        {/* LEFT: Inputs */}
        <div className="lg:col-span-5 space-y-10">
          {/* Model class */}
          <div>
            <SectionHeader
              num="01"
              title="Which model are you using?"
              hint="Energy and water scale with model class more than any other factor."
            />
            <div className="flex flex-wrap gap-2 mt-4">
              {MODEL_PRESETS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => applyModel(m.id)}
                  className={`chip ${modelId === m.id ? "chip-active" : ""}`}
                  title={m.note}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-ink-400 mt-3 leading-relaxed">
              {MODEL_PRESETS.find((m) => m.id === modelId)?.note}
            </p>
          </div>

          {/* Region */}
          <div>
            <SectionHeader
              num="02"
              title="Where is the data centre?"
              hint="Grid carbon intensity varies ~65× between Iceland and India."
            />
            <div className="mt-4">
              <select
                value={regionId}
                onChange={(e) => applyRegion(e.target.value)}
                className="input-base w-full border border-ink-700 px-3 py-2.5"
              >
                {REGION_PRESETS.map((r) => (
                  <option key={r.id} value={r.id} className="bg-ink-900">
                    {r.label} — {r.gridIntensity} gCO₂/kWh
                  </option>
                ))}
              </select>
              <p className="text-xs text-ink-400 mt-3 leading-relaxed">
                {REGION_PRESETS.find((r) => r.id === regionId)?.note}
              </p>
            </div>
          </div>

          {/* Usage */}
          <div>
            <SectionHeader
              num="03"
              title="How often do you prompt?"
            />
            <div className="flex flex-wrap gap-2 mt-4">
              {USAGE_PRESETS.map((u) => (
                <button
                  key={u.id}
                  onClick={() => applyUsage(u.promptsPerDay)}
                  className={`chip ${
                    inputs.promptsPerDay === u.promptsPerDay ? "chip-active" : ""
                  }`}
                >
                  {u.label} · {u.promptsPerDay}/day
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-6 mt-6">
              <InputField
                label="Prompts / day"
                value={inputs.promptsPerDay}
                onChange={(v) => setField("promptsPerDay", v)}
                min={0}
                step={1}
              />
              <InputField
                label="Days / month"
                value={inputs.daysPerMonth}
                onChange={(v) => setField("daysPerMonth", v)}
                min={1}
                max={31}
                step={1}
              />
            </div>
          </div>

          {/* Advanced */}
          <div>
            <button
              onClick={() => setShowAdvanced((s) => !s)}
              className="micro-label flex items-center gap-2 text-ink-400 hover:text-ink-100 transition-colors"
            >
              <span>{showAdvanced ? "Hide" : "Show"} advanced assumptions</span>
              <span className={`transition-transform ${showAdvanced ? "rotate-180" : ""}`}>
                ↓
              </span>
            </button>
            {showAdvanced && (
              <div className="mt-6 pt-6 border-t border-ink-800 space-y-6">
                <InputField
                  label="Energy per prompt (Wh)"
                  value={inputs.whPerPrompt}
                  onChange={(v) => setField("whPerPrompt", v)}
                  step={0.01}
                  hint="Overridden by model preset. Typical: 0.3 Wh (GPT-4o class)."
                />
                <InputField
                  label="Water per prompt (mL)"
                  value={inputs.mlPerPrompt}
                  onChange={(v) => setField("mlPerPrompt", v)}
                  step={0.01}
                  hint="OpenAI 2025 disclosure: ~0.32 mL. Older academic estimates: up to 30 mL."
                />
                <InputField
                  label="PUE"
                  value={inputs.pue}
                  onChange={(v) => setField("pue", v)}
                  min={1}
                  step={0.01}
                  hint="Power Usage Effectiveness. Hyperscale data centres: 1.1–1.3."
                />
                <InputField
                  label="Grid intensity (gCO₂/kWh)"
                  value={inputs.gridIntensity}
                  onChange={(v) => setField("gridIntensity", v)}
                  step={1}
                  hint="Overridden by region preset."
                />
                <InputField
                  label="Upstream water (L/kWh)"
                  value={inputs.waterPerKwh}
                  onChange={(v) => setField("waterPerKwh", v)}
                  step={0.1}
                  hint="Consumptive water at the power plant. Varies with generation mix."
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-ink-800">
            <button onClick={copyShareLink} className="btn-primary">
              {copied ? "Link copied ✓" : "Copy share link"}
            </button>
            <button onClick={exportCsv} className="btn-ghost">
              Export CSV
            </button>
            <button onClick={reset} className="btn-ghost">
              Reset
            </button>
          </div>
        </div>

        {/* RIGHT: Results */}
        <div className="lg:col-span-7 space-y-10">
          <div className="micro-label">Results</div>

          {/* Three big numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <StatBlock
              color="water"
              label="Water / month"
              value={fmtNum(results.totalWaterLMonth, 2)}
              unit="L"
              lowHigh={[band.low.totalWaterLMonth, band.high.totalWaterLMonth]}
              equivalents={WATER_EQUIVALENTS}
              equivalentValue={results.totalWaterLMonth}
            />
            <StatBlock
              color="carbon"
              label="CO₂ / month"
              value={fmtNum(results.co2kgMonth, 2)}
              unit="kg"
              lowHigh={[band.low.co2kgMonth, band.high.co2kgMonth]}
              equivalents={CARBON_EQUIVALENTS}
              equivalentValue={results.co2kgMonth * 1000 /* to grams */}
            />
            <StatBlock
              color="energy"
              label="Energy / month"
              value={fmtNum(results.kWhMonth, 2)}
              unit="kWh"
              lowHigh={[band.low.kWhMonth, band.high.kWhMonth]}
              equivalents={ENERGY_EQUIVALENTS}
              equivalentValue={results.kWhMonth}
            />
          </div>

          {/* Chart */}
          <div className="pt-8 border-t border-ink-800">
            <Chart results={results} />
          </div>

          {/* Yearly projection */}
          <div className="pt-8 border-t border-ink-800">
            <div className="micro-label mb-4">Yearly projection</div>
            <div className="grid grid-cols-3 gap-4 font-mono">
              <YearlyStat
                value={fmtNum(results.totalWaterLYear, 0)}
                unit="L"
                label="water"
                color="water"
              />
              <YearlyStat
                value={fmtNum(results.co2kgYear, 1)}
                unit="kg"
                label="CO₂"
                color="carbon"
              />
              <YearlyStat
                value={fmtNum(results.kWhYear, 1)}
                unit="kWh"
                label="energy"
                color="energy"
              />
            </div>
          </div>

          {/* Formula callout */}
          <div className="pt-8 border-t border-ink-800">
            <div className="micro-label mb-4">The math, end to end</div>
            <pre className="text-xs font-mono text-ink-300 leading-relaxed whitespace-pre-wrap">
{`kWh/day   = (prompts/day × Wh/prompt × PUE) ÷ 1000
CO₂/day   = kWh/day × grid_intensity (gCO₂/kWh)
water/day = (prompts/day × mL/prompt ÷ 1000)
          + (kWh/day × L/kWh)`}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}

/* --- Sub-components --- */

function SectionHeader({
  num,
  title,
  hint,
}: {
  num: string;
  title: string;
  hint?: string;
}) {
  return (
    <div>
      <div className="flex items-baseline gap-3 mb-1">
        <span className="font-mono text-xs text-ink-500 tabular-nums">{num}</span>
        <h2 className="font-display text-xl md:text-2xl text-ink-50 font-light">
          {title}
        </h2>
      </div>
      {hint && (
        <p className="text-xs text-ink-400 ml-8 md:ml-9 leading-relaxed">
          {hint}
        </p>
      )}
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  hint,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="micro-label block mb-2">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        min={min}
        max={max}
        step={step}
        className="input-base"
      />
      {hint && <p className="text-[11px] text-ink-500 mt-2 leading-relaxed">{hint}</p>}
    </label>
  );
}

function KeyNumber({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: string;
  unit: string;
  color: "water" | "carbon" | "energy";
}) {
  const colorClass =
    color === "water" ? "text-water" : color === "carbon" ? "text-carbon" : "text-energy";
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-ink-800 pb-2">
      <span className="text-ink-400 text-xs uppercase tracking-micro font-mono">
        {label}
      </span>
      <span className={`${colorClass} tabular-nums`}>
        {value} <span className="text-ink-500 text-[11px]">{unit}</span>
      </span>
    </div>
  );
}

function StatBlock({
  color,
  label,
  value,
  unit,
  lowHigh,
  equivalents,
  equivalentValue,
}: {
  color: "water" | "carbon" | "energy";
  label: string;
  value: string;
  unit: string;
  lowHigh: [number, number];
  equivalents: Equivalent[];
  equivalentValue: number;
}) {
  const colorClass =
    color === "water" ? "text-water" : color === "carbon" ? "text-carbon" : "text-energy";
  const borderClass =
    color === "water"
      ? "border-water/30"
      : color === "carbon"
        ? "border-carbon/30"
        : "border-energy/30";

  const best = pickBestEquivalent(equivalentValue, equivalents);
  const eqLabel =
    best.count < 1
      ? `${(1 / best.count).toFixed(0)} × less than one ${best.eq.label}`
      : `≈ ${best.count < 10 ? best.count.toFixed(1) : Math.round(best.count)} × ${best.eq.label}`;

  return (
    <div
      className={`group p-5 border-l-2 ${borderClass} bg-ink-900/30 transition-colors hover:bg-ink-900/50`}
    >
      <div className="micro-label mb-3">{label}</div>
      <div className="stat-num text-stat-sm">
        <span className={colorClass}>{value}</span>
        <span className="text-ink-400 text-lg font-sans ml-2">{unit}</span>
      </div>
      <div className="mt-3 font-mono text-[11px] text-ink-400">
        range {fmtNum(lowHigh[0], 2)} – {fmtNum(lowHigh[1], 2)} {unit}
      </div>
      <div className="mt-4 pt-3 border-t border-ink-800">
        <div className="flex items-start gap-2">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-ink-500 shrink-0 mt-0.5"
          >
            <path d={ICON_PATHS[best.eq.icon] || ""} />
          </svg>
          <span className="text-xs text-ink-300 leading-snug">{eqLabel}</span>
        </div>
        {best.eq.note && (
          <p className="text-[10px] text-ink-500 mt-1 ml-6">{best.eq.note}</p>
        )}
      </div>
    </div>
  );
}

function YearlyStat({
  value,
  unit,
  label,
  color,
}: {
  value: string;
  unit: string;
  label: string;
  color: "water" | "carbon" | "energy";
}) {
  const colorClass =
    color === "water" ? "text-water" : color === "carbon" ? "text-carbon" : "text-energy";
  return (
    <div>
      <div className={`${colorClass} text-2xl md:text-3xl tabular-nums font-display font-light`}>
        {value}
        <span className="text-ink-500 text-sm ml-1 font-sans">{unit}</span>
      </div>
      <div className="micro-label mt-1">{label} / yr</div>
    </div>
  );
}
