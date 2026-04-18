import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["300", "400", "500", "600"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "AI Footprint — Water & Carbon Calculator",
  description:
    "Transparent, auditable estimates of the water and carbon cost of AI usage. Assumptions explicit, math visible, sources cited.",
  openGraph: {
    title: "AI Footprint — Water & Carbon Calculator",
    description:
      "Transparent estimates of the water and carbon cost of AI usage.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="min-h-screen flex flex-col">
        <header className="relative z-10 border-b border-ink-800/60">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex items-center justify-between">
            <Link href="/" className="flex items-baseline gap-3 group">
              <span className="font-display text-xl tracking-tight text-ink-50">
                AI Footprint
              </span>
              <span className="micro-label hidden sm:inline text-ink-500 group-hover:text-ink-300 transition-colors">
                v1.0 · research-grade
              </span>
            </Link>
            <nav className="flex items-center gap-6">
              <Link
                href="/methodology"
                className="text-sm text-ink-300 hover:text-ink-50 transition-colors"
              >
                Methodology
              </Link>
              <Link
                href="/sources"
                className="text-sm text-ink-300 hover:text-ink-50 transition-colors"
              >
                Sources
              </Link>
            </nav>
          </div>
        </header>

        <main className="relative z-10 flex-1">{children}</main>

        <footer className="relative z-10 border-t border-ink-800/60 mt-16">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="text-xs text-ink-400 max-w-2xl leading-relaxed">
              Estimates are order-of-magnitude. Real figures vary by model, context
              length, data centre, hardware, and grid mix. Swap in measured data
              where available.
            </div>
            <div className="micro-label text-ink-500">
              Built for pragmatic ESG conversations
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
