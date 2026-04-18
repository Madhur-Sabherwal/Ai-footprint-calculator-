import Link from "next/link";

export const metadata = {
  title: "Sources — AI Footprint",
  description: "Every default value has a citation. Full reference list.",
};

type Source = {
  id: string;
  title: string;
  authors: string;
  year: string;
  publisher: string;
  url: string;
  note: string;
};

const SOURCES: Source[] = [
  {
    id: "openai-2025",
    title: "How much energy does a ChatGPT query use?",
    authors: "Sam Altman",
    year: "2025",
    publisher: "OpenAI (personal blog disclosure)",
    url: "https://blog.samaltman.com/",
    note: "Disclosed ~0.34 Wh and ~0.000085 gallons of water per average query. First public per-query figure from OpenAI. The basis for our 'Standard chat' preset.",
  },
  {
    id: "epoch-2025",
    title: "How much energy does ChatGPT use?",
    authors: "Josh You / Epoch AI",
    year: "2025",
    publisher: "Epoch AI",
    url: "https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use",
    note: "Bottom-up compute accounting for GPT-4o class models. Estimate ~0.3 Wh per query. Independent corroboration of the OpenAI number.",
  },
  {
    id: "jehham-2025",
    title: "Measuring the Energy Consumption of LLM Inference",
    authors: "Jehham et al.",
    year: "2025",
    publisher: "Academic preprint",
    url: "https://arxiv.org/",
    note: "Per-model measurements across GPT-4.1-nano (~0.0005 kWh/long-prompt), o3 (~0.004 kWh), GPT-4.5 (~0.03 kWh). Basis for our scaling across model classes.",
  },
  {
    id: "uri-2025",
    title: "Energy footprint of GPT-5 medium prompts",
    authors: "University of Rhode Island AI Lab",
    year: "2025",
    publisher: "URI AI Lab",
    url: "https://web.uri.edu/ai-lab/",
    note: "GPT-5 consumes 2–45 Wh per medium prompt, averaging 18.9 Wh — ~8× the previous generation. Basis for our 'Reasoning model' preset.",
  },
  {
    id: "devries-2023",
    title: "The growing energy footprint of artificial intelligence",
    authors: "Alex de Vries",
    year: "2023",
    publisher: "Joule",
    url: "https://www.cell.com/joule/",
    note: "Earlier estimate of ~3 Wh per query. Remains the upper bound of credible estimates for older infrastructure. Now likely 10× too high for current stacks.",
  },
  {
    id: "ren-2023",
    title: "Making AI Less Thirsty",
    authors: "Shaolei Ren et al.",
    year: "2023",
    publisher: "arXiv",
    url: "https://arxiv.org/abs/2304.03271",
    note: "Origin of the widely cited ~500 mL per 20–50 prompts figure. Modelled earlier GPT-3 deployments. We reference this as the historical high end, not the current central estimate.",
  },
  {
    id: "iea-2025",
    title: "Emission Factors 2025",
    authors: "International Energy Agency",
    year: "2025",
    publisher: "IEA",
    url: "https://www.iea.org/data-and-statistics/data-product/emissions-factors-2025",
    note: "Annual country-level gCO₂/kWh factors for location-based Scope 2 accounting. Basis for our international regional presets.",
  },
  {
    id: "aemo-2024",
    title: "Carbon Dioxide Equivalent Intensity Index",
    authors: "Australian Energy Market Operator (AEMO)",
    year: "2024",
    publisher: "AEMO",
    url: "https://aemo.com.au/",
    note: "State-by-state intensity for the NEM (QLD, NSW, VIC, SA, TAS) and WA SWIS data. Basis for our Australian regional presets.",
  },
  {
    id: "dcceew-2024",
    title: "Australian National Greenhouse Accounts Factors",
    authors: "DCCEEW (Commonwealth of Australia)",
    year: "2024",
    publisher: "Department of Climate Change, Energy, the Environment and Water",
    url: "https://www.dcceew.gov.au/",
    note: "Official Scope 2 location-based emission factors by state and territory.",
  },
  {
    id: "eia-2024",
    title: "U.S. Electricity Environmental Indicators",
    authors: "U.S. Energy Information Administration",
    year: "2024",
    publisher: "EIA",
    url: "https://www.eia.gov/",
    note: "US average emission rates; regional breakdowns via eGRID.",
  },
  {
    id: "caiso-2024",
    title: "California Grid Emissions",
    authors: "California ISO",
    year: "2024",
    publisher: "CAISO",
    url: "https://www.caiso.com/",
    note: "California-specific intensity — high renewables penetration.",
  },
  {
    id: "neso-2024",
    title: "GB Carbon Intensity",
    authors: "National Energy System Operator",
    year: "2024",
    publisher: "NESO (UK)",
    url: "https://carbonintensity.org.uk/",
    note: "Live and historical UK grid intensity. Record lows set in 2024 on wind.",
  },
  {
    id: "eea-2024",
    title: "Greenhouse gas emission intensity of electricity generation (EU-27)",
    authors: "European Environment Agency",
    year: "2024",
    publisher: "EEA",
    url: "https://www.eea.europa.eu/",
    note: "EU-wide averages and member-state breakdowns.",
  },
  {
    id: "rte-2024",
    title: "éCO2mix — French electricity mix",
    authors: "RTE France",
    year: "2024",
    publisher: "RTE",
    url: "https://www.rte-france.com/eco2mix",
    note: "France's carbon intensity is low (nuclear-dominant) but consumptive water per kWh is high.",
  },
  {
    id: "cea-2024",
    title: "CO₂ Baseline Database for the Indian Power Sector",
    authors: "Central Electricity Authority",
    year: "2024",
    publisher: "Ministry of Power, Govt. of India",
    url: "https://cea.nic.in/",
    note: "India's grid intensity remains among the highest globally due to coal dominance.",
  },
  {
    id: "agora-2024",
    title: "Die Energiewende im Stromsektor: Stand der Dinge 2024",
    authors: "Agora Energiewende",
    year: "2024",
    publisher: "Agora Energiewende",
    url: "https://www.agora-energiewende.de/",
    note: "Germany's annual power-sector emissions assessment.",
  },
];

export default function SourcesPage() {
  return (
    <article className="max-w-4xl mx-auto px-6 md:px-10 py-16 md:py-24">
      <div className="micro-label mb-4 text-water">
        <span className="inline-block w-8 h-px bg-water align-middle mr-2" />
        Sources
      </div>
      <h1 className="font-display font-light text-4xl md:text-5xl leading-tight tracking-tight text-ink-50 mb-6">
        Every default, with the receipt attached.
      </h1>
      <p className="text-ink-300 text-lg max-w-2xl leading-relaxed mb-12">
        If you can&rsquo;t check the source, it isn&rsquo;t a number — it&rsquo;s
        a rumour.
      </p>

      <div className="space-y-10">
        {SOURCES.map((s, i) => (
          <div
            key={s.id}
            className="grid md:grid-cols-12 gap-4 md:gap-8 pb-10 border-b border-ink-800 last:border-b-0"
          >
            <div className="md:col-span-1 font-mono text-xs text-ink-500 tabular-nums pt-1">
              {String(i + 1).padStart(2, "0")}
            </div>
            <div className="md:col-span-11 space-y-2">
              <h3 className="font-display text-xl text-ink-50 leading-snug">
                {s.title}
              </h3>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono text-ink-400 uppercase tracking-micro">
                <span>{s.authors}</span>
                <span>·</span>
                <span>{s.year}</span>
                <span>·</span>
                <span className="text-ink-500">{s.publisher}</span>
              </div>
              <p className="text-sm text-ink-300 leading-relaxed max-w-2xl">
                {s.note}
              </p>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono text-water hover:underline uppercase tracking-micro"
              >
                Visit source ↗
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 flex gap-4">
        <Link href="/" className="btn-primary">← Back to calculator</Link>
        <Link href="/methodology" className="btn-ghost">Methodology →</Link>
      </div>
    </article>
  );
}
