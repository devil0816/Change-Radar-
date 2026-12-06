import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Radar,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { DemoLoginButton } from "@/components/DemoLoginButton";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Radar className="h-4 w-4" />
            </span>
            <span>Change Radar</span>
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              Early Access MVP
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Start free setup
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 mb-5">
              <span>Built for small Shopify stores shipping physical goods</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
              Stop getting blindsided by carrier fees, shipping delays, and
              platform rule changes.
            </h1>

            <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-2xl">
              Change Radar watches the shipping carriers, sales channels, and
              payment services your Shopify store relies on—turning critical
              updates into plain-English impacts and clear next steps.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <span>Set up your store in 90 seconds</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <DemoLoginButton
                role="merchant"
                label="Explore live demo store"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                No Shopify OAuth required to start
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Quiet weeks = zero filler alerts
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Every claim linked to original source
              </span>
            </div>
          </div>

          {/* Illustrative Alert Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
                    UPS
                  </span>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                    Action Needed
                  </span>
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  Illustrative Alert Preview
                </span>
              </div>

              <h3 className="text-base font-semibold text-slate-900">
                UPS adjusting residential &amp; peak-demand surcharges for US
                Ground parcels
              </h3>

              <div className="mt-4 space-y-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    1. What changed
                  </div>
                  <p className="text-slate-700">
                    Updates US Domestic Ground Residential surcharges and
                    dimensional-weight rounding rules.
                  </p>
                </div>

                <div className="rounded-lg bg-sky-50/70 border border-sky-100 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-800 mb-1">
                    2. How it may affect your store
                  </div>
                  <p className="text-slate-700">
                    <span className="font-semibold text-emerald-700">
                      Confirmed:
                    </span>{" "}
                    You monitor UPS + Domestic US.{" "}
                    <span className="font-semibold text-sky-700">
                      Estimated:
                    </span>{" "}
                    Standard 1–10 lb home deliveries may cost more on free-shipping
                    orders.
                  </p>
                </div>

                <div className="rounded-lg bg-emerald-50/70 border border-emerald-100 p-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 mb-1">
                    3. What to do next
                  </div>
                  <p className="text-slate-800">
                    Check label costs on your top 3 SKUs in Shopify Shipping after
                    the effective date before running free-shipping promos.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>Source excerpt &amp; timestamp preserved</span>
                <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                  Original notice <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Positioning / Comparison */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">
            Not a news feed. Not a noisy page diff.
          </h2>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Every alert answers three operational questions and clearly separates
            source-confirmed facts from store estimates.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                vs. News Aggregators
              </div>
              <h3 className="mt-2 font-semibold text-slate-900">
                Filtered to your stack
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Skip macro retail headlines. Only see official changes for the
                carriers, channels, and weight tiers you actually ship.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                vs. Uptime / HTML Monitors
              </div>
              <h3 className="mt-2 font-semibold text-slate-900">
                Actionable, never raw diffs
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                We don&apos;t ping you when a footer copyright changes. Updates are
                translated into concrete Shopify &amp; fulfillment next steps.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                vs. Ops Consultants
              </div>
              <h3 className="mt-2 font-semibold text-slate-900">
                Always-on micro-SaaS
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Get continuous carrier and policy awareness with verifiable
                source snapshots at a fraction of retainer cost.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Hypothesis */}
      <section className="border-t border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900">
              Simple pricing for lean stores
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              14-day free trial. Catching one hidden surcharge or payout hold
              pays for a year.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="text-sm font-semibold text-slate-900">Starter</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold">$19</span>
                <span className="text-sm text-slate-500">/month</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                For solo Shopify founders watching their core carriers.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Up to 4 monitored services
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Weekly digest + instant urgent alerts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Full source evidence &amp; history archive
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 relative">
              <span className="absolute -top-3 right-5 rounded-full bg-slate-900 px-3 py-0.5 text-xs font-medium text-white">
                Multi-Channel
              </span>
              <div className="text-sm font-semibold text-slate-900">Growth</div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold">$49</span>
                <span className="text-sm text-slate-500">/month</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                For stores shipping across multiple carriers and marketplaces.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Unlimited monitored services in catalog
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Daily or weekly digests + team routing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Priority new carrier/marketplace requests
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5" />
              Does not replace legal/tax advice or compute exact SKU P&amp;L.
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              <DemoLoginButton
                role="operator"
                label="Inspect Operator Review Queue →"
                className="underline hover:text-slate-800"
              />
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
