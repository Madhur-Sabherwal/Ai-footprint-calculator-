# AI Footprint — Water & Carbon Calculator

Transparent, auditable estimates of the water and carbon cost of AI usage. Every assumption is editable, every default has a citation, every result shows a sensitivity band.

Built with Next.js 14 (App Router), TypeScript, and Tailwind. Zero runtime dependencies beyond React — no chart library, no icon package, no analytics. Deploys cleanly to Vercel, Netlify, Cloudflare Pages, or any static host that understands Next.js output.

---

## What's different from v1

This is a rebuild of the original single-file `index.html` calculator, addressing five credibility issues:

1. **Water default was ~100× too high.** v1 defaulted to 30 mL/prompt (Ren et al. 2023, pre-efficiency-gain era). v2 defaults to 0.32 mL — OpenAI's own June 2025 operator disclosure — with the old figure available as a preset.
2. **Chart mixed units on one axis.** v1 plotted litres, grams, and kWh on the same y-axis; whichever was biggest erased the others. v2 renders three separate visualisations, each with its own scale and unit.
3. **Model class wasn't modelled.** v1 had a flat Wh/prompt input. v2 exposes five model classes (nano, standard, long-context, reasoning, agent) — the single biggest lever on real energy use.
4. **No real-world equivalents.** v2 renders "≈ N minutes of showering" / "km driven" / "phone charges" next to every headline number.
5. **No shareable state.** v2 encodes all inputs in the URL query string — copy the link, share the scenario.

Regional grids cover the NEM (state-by-state including WA SWIS separately), EU, UK, US, California, France, Iceland, India, Germany. Every default has a citation on the `/sources` page.

---

## Local development

Requires Node 18.17+ (Next.js 14 minimum).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Build the production bundle:

```bash
npm run build
npm start
```

---

## Deploy to Vercel

### Option A — Vercel CLI (fastest)

```bash
npm i -g vercel
vercel
```

First run walks through linking the project. Subsequent `vercel` calls deploy a preview; `vercel --prod` promotes to production. No `vercel.json` needed — Next.js is auto-detected.

### Option B — GitHub + Vercel dashboard

1. Push this folder to a GitHub repo.
2. In the Vercel dashboard, click **Add New → Project**, import the repo.
3. Framework preset will auto-detect as "Next.js". Leave all defaults.
4. Click **Deploy**. First deploy takes ~45 seconds.

Environment variables: none required.

Custom domain: add it in the Vercel project's **Settings → Domains** after first deploy.

---

## Deploy to other hosts

**Netlify** — push to GitHub, connect the repo, framework auto-detects. No `netlify.toml` needed.

**Cloudflare Pages** — push to GitHub, connect, set build command `npm run build` and output directory `.next`. Use the "Next.js" preset.

**Static export (any CDN)** — this app is fully static. Add `output: 'export'` to `next.config.mjs`, run `npm run build`, and upload the `out/` folder to any S3 / GitHub Pages / Cloudflare-R2-fronted bucket.

---

## File layout

```
ai-footprint-calculator/
├── app/
│   ├── globals.css              # design tokens + Tailwind layers
│   ├── layout.tsx               # fonts, nav, footer
│   ├── page.tsx                 # home — hosts <Calculator />
│   ├── methodology/page.tsx     # how the math works
│   └── sources/page.tsx         # 16 cited references
├── components/
│   ├── Calculator.tsx           # all input state, URL sync, localStorage
│   └── Chart.tsx                # three SVG charts, one per unit
├── lib/
│   ├── calculations.ts          # pure math + sensitivity band
│   ├── presets.ts               # models + regions, all cited
│   └── equivalents.ts           # shower / km driven / phone charges
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.mjs
└── postcss.config.mjs
```

No `public/` images — the design is entirely typographic + SVG inline. Favicon can be added as `app/icon.png` if desired; Next.js will auto-wire it.

---

## Design system

- **Display type** — Fraunces (distinctive serif, variable weight + SOFT axis)
- **Body** — IBM Plex Sans
- **Mono/numerics** — JetBrains Mono
- **Palette** — warm near-black background (`#0A0A0B`), warm cream foreground (`#F5F5F0`), cyan accent for water (`#67E8F9`), amber for carbon (`#FBBF24`), violet for energy (`#A78BFA`)

Aesthetic target: research publication / editorial journalism. Intentionally avoids the purple-gradient SaaS look and the green-and-leaves eco look — both signal "marketing" rather than "measurement".

---

## Roadmap

- Token-based mode (input tokens + output tokens separately) for users who want more precision than per-prompt modelling allows
- Side-by-side scenario compare ("me on GPT-4o vs. me on o3")
- Training-mode calculator (GPU-hours → kWh)
- Live grid-intensity fetch for the UK (NESO has a public API)
- Accessibility audit pass (currently: focus rings, semantic HTML, no ARIA on the charts yet)
- Source-tooltip popovers on individual inputs

PRs welcome.

---

## License

MIT — fork it, improve it, deploy it. Attribution appreciated.

Concept by Madhur Sabherwal, rebuilt with Claude. Built for pragmatic ESG conversations: assumptions explicit, math auditable, results actionable.
