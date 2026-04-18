"use client";

import { Results, fmtNum } from "@/lib/calculations";

type Props = {
  results: Results;
};

// Three small SVG charts — one per dimension.
// Why separate? Mixing L, g and kWh on one axis was the flaw in v1.
export function Chart({ results }: Props) {
  const waterMax = Math.max(results.directWaterLDay, results.powerWaterLDay) * 1.2 || 1;

  return (
    <div className="grid md:grid-cols-3 gap-8 pt-2">
      {/* WATER — stacked bar: direct vs power plant */}
      <div>
        <div className="flex items-baseline justify-between mb-4">
          <span className="micro-label text-water">Water breakdown</span>
          <span className="text-xs text-ink-400 font-mono tabular-nums">L / day</span>
        </div>
        <WaterStack
          direct={results.directWaterLDay}
          power={results.powerWaterLDay}
          max={waterMax}
        />
      </div>

      {/* CO2 — bar chart scaled to daily */}
      <div>
        <div className="flex items-baseline justify-between mb-4">
          <span className="micro-label text-carbon">Carbon · CO₂</span>
          <span className="text-xs text-ink-400 font-mono tabular-nums">g / day</span>
        </div>
        <SingleBar
          value={results.co2gDay}
          max={results.co2gDay * 1.2 || 1}
          color="#FBBF24"
          label={fmtNum(results.co2gDay, 0) + " g"}
        />
        <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-ink-400">
          <span>monthly</span>
          <span className="text-ink-200 tabular-nums">{fmtNum(results.co2kgMonth, 2)} kg</span>
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono text-ink-400">
          <span>yearly</span>
          <span className="text-ink-200 tabular-nums">{fmtNum(results.co2kgYear, 1)} kg</span>
        </div>
      </div>

      {/* ENERGY */}
      <div>
        <div className="flex items-baseline justify-between mb-4">
          <span className="micro-label text-energy">Energy</span>
          <span className="text-xs text-ink-400 font-mono tabular-nums">kWh / day</span>
        </div>
        <SingleBar
          value={results.kWhDay}
          max={results.kWhDay * 1.2 || 1}
          color="#A78BFA"
          label={fmtNum(results.kWhDay, 3) + " kWh"}
        />
        <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-ink-400">
          <span>monthly</span>
          <span className="text-ink-200 tabular-nums">{fmtNum(results.kWhMonth, 2)} kWh</span>
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono text-ink-400">
          <span>yearly</span>
          <span className="text-ink-200 tabular-nums">{fmtNum(results.kWhYear, 1)} kWh</span>
        </div>
      </div>
    </div>
  );
}

function SingleBar({
  value,
  max,
  color,
  label,
}: {
  value: number;
  max: number;
  color: string;
  label: string;
}) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div className="h-12 bg-ink-800/40 border border-ink-800 relative overflow-hidden">
        <div
          className="h-full transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%`, background: color, opacity: 0.9 }}
        />
        <div className="absolute inset-0 flex items-center px-3">
          <span className="font-mono text-sm tabular-nums text-ink-50 mix-blend-difference">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

function WaterStack({
  direct,
  power,
  max,
}: {
  direct: number;
  power: number;
  max: number;
}) {
  const total = direct + power || 1;
  const directPct = (direct / max) * 100;
  const powerPct = (power / max) * 100;

  return (
    <div>
      <div className="space-y-2">
        <div>
          <div className="flex items-baseline justify-between text-[11px] font-mono text-ink-400 mb-1">
            <span>Direct cooling</span>
            <span className="text-water tabular-nums">{fmtNum(direct, 3)} L</span>
          </div>
          <div className="h-3 bg-ink-800/40 border border-ink-800 relative">
            <div
              className="h-full bg-water transition-[width] duration-500 ease-out"
              style={{ width: `${directPct}%`, opacity: 0.9 }}
            />
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between text-[11px] font-mono text-ink-400 mb-1">
            <span>Upstream (power plant)</span>
            <span className="text-water-dark tabular-nums">{fmtNum(power, 3)} L</span>
          </div>
          <div className="h-3 bg-ink-800/40 border border-ink-800 relative">
            <div
              className="h-full transition-[width] duration-500 ease-out"
              style={{ width: `${powerPct}%`, background: "#0891B2", opacity: 0.9 }}
            />
          </div>
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-ink-800 flex items-baseline justify-between">
        <span className="micro-label">Total / day</span>
        <span className="font-mono text-water tabular-nums text-sm">
          {fmtNum(total, 3)} L
        </span>
      </div>
    </div>
  );
}
