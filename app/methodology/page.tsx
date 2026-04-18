import Link from "next/link";

export const metadata = {
  title: "Methodology — AI Footprint",
  description:
    "How the calculations work, which assumptions drive the numbers, and where the defaults come from.",
};

export default function MethodologyPage() {
  return (
    <article className="max-w-3xl mx-auto px-6 md:px-10 py-16 md:py-24">
      <div className="micro-label mb-4 text-water">
        <span className="inline-block w-8 h-px bg-water align-middle mr-2" />
        Methodology
      </div>
      <h1 className="font-display font-light text-4xl md:text-5xl leading-tight tracking-tight text-ink-50 mb-10">
        How the numbers are built — and why each one is uncertain.
      </h1>

      <section className="prose-section">
        <h2>The end-to-end formula</h2>
        <p>
          The calculator multiplies four things to produce three outputs. Every
          intermediate is visible; every coefficient is editable.
        </p>
        <pre className="formula">
{`kWh/day  = (prompts/day × Wh/prompt × PUE) ÷ 1000
CO₂/day  = kWh/day × grid_intensity (gCO₂/kWh)
water/day = (prompts/day × mL/prompt ÷ 1000)
         + (kWh/day × L/kWh_upstream)`}
        </pre>

        <h2>Why we split water into two streams</h2>
        <p>
          &ldquo;AI uses water&rdquo; conflates two distinct flows. <span className="hl">Direct
          cooling water</span> evaporates in the data centre&rsquo;s cooling towers —
          measured and reported by hyperscalers in their sustainability disclosures.{" "}
          <span className="hl">Upstream generation water</span> is consumptive water use at
          the power plant itself (thermoelectric cooling, hydro evaporation). Both
          matter; neither is routinely reported together. Splitting them makes the
          accounting legible.
        </p>

        <h2>Why defaults matter more than you&rsquo;d think</h2>
        <p>
          The most-cited water figure in AI discourse — ~500 mL per 20–50 prompts,
          or roughly 10–30 mL per prompt — comes from Ren et al. (2023), which
          modelled older inference stacks. OpenAI&rsquo;s own June 2025 disclosure
          puts per-query water at ~0.000085 gallons — about{" "}
          <span className="hl">0.32 mL</span>. That&rsquo;s two orders of magnitude
          lower.
        </p>
        <p>
          Which is &ldquo;right&rdquo;? Probably both, for different moments in time.
          Efficiency gains at hyperscalers have been large; older models deployed
          with low utilisation genuinely were wasteful. The right move for a
          calculator is to <span className="hl">default to the operator-disclosed
          figure</span> and expose the historical range as a model-class preset.
          That&rsquo;s what we&rsquo;ve done.
        </p>

        <h2>Model class is the single biggest lever</h2>
        <p>
          A reasoning model (o-series, GPT-5, extended-thinking Claude) can use{" "}
          <span className="hl">50–100× more</span> energy per query than a nano
          model. This dwarfs differences in PUE, grid intensity, or data-centre
          location. If you remember one thing: the choice of model matters more
          than the choice of provider.
        </p>

        <h2>What the sensitivity band means</h2>
        <p>
          Results are shown as a point estimate and a <span className="hl">50% /
          200% band</span> on the &ldquo;squishy&rdquo; inputs — energy and water per
          prompt — with a smaller band on grid intensity (less uncertain at the
          regional level). This is intentional: a single number invites false
          precision; a band invites honest conversation.
        </p>

        <h2>What this calculator does <em>not</em> model</h2>
        <ul>
          <li>
            <span className="hl">Training.</span> The calculator addresses
            inference only. Training is amortised across billions of queries, so
            per-query impact is small; the absolute one-off cost is enormous. A
            separate tool.
          </li>
          <li>
            <span className="hl">Embodied emissions.</span> GPU manufacturing,
            data-centre construction, network infrastructure — all real, all
            excluded here. Expect this to add ~20–30% to operational numbers.
          </li>
          <li>
            <span className="hl">Network and end-user device.</span> The phone or
            laptop you&rsquo;re prompting from also burns electricity. Not
            captured.
          </li>
          <li>
            <span className="hl">Scope-3 upstream at hyperscalers.</span> Purchased
            renewable energy certificates (PPAs) can reduce location-based
            emissions on paper. Market-based accounting isn&rsquo;t modelled.
          </li>
        </ul>

        <h2>Where the defaults come from</h2>
        <p>
          Every preset value has a citation. See{" "}
          <Link href="/sources" className="text-water hover:underline">
            Sources
          </Link>{" "}
          for the full reference list — Epoch AI, OpenAI&rsquo;s 2025 disclosure,
          the IEA Emission Factors 2025, AEMO for Australia, EPRI, and several
          academic papers.
        </p>

        <div className="mt-12 p-5 border border-ink-800 bg-ink-900/40">
          <div className="micro-label mb-2 text-water">Our bias</div>
          <p className="text-sm text-ink-300 leading-relaxed">
            We&rsquo;d rather be <span className="italic">defensibly
            conservative</span> than <span className="italic">narratively alarming</span>.
            Most of the AI-environmental-impact discourse is off by 1–2 orders of
            magnitude on inference, because it&rsquo;s extrapolated from 2022–2023
            numbers and applied to 2025 infrastructure. This tool tries to be
            honest about what we actually know, and transparent about what we
            don&rsquo;t.
          </p>
        </div>

        <div className="mt-10 flex gap-4">
          <Link href="/" className="btn-primary">← Back to calculator</Link>
          <Link href="/sources" className="btn-ghost">Sources →</Link>
        </div>
      </section>
    </article>
  );
}
