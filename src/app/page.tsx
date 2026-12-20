import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Mail,
  Package,
  Radar,
  ShieldAlert,
  Store,
  Truck,
} from "lucide-react";
import { DemoLoginButton } from "@/components/DemoLoginButton";
import { SERVICE_CATALOG } from "@/lib/catalog";
import { SITE_CONFIG } from "@/lib/siteConfig";

const FAQS = [
  {
    q: "How do you personalize alerts without connecting my Shopify store?",
    a: "During a 90-second onboarding setup, you pick the carriers, sales channels, shipping regions, and package weight tiers (< 1 lb, 1–10 lb, > 10 lb) your store uses. We filter every official notice against that profile—no Shopify OAuth or customer data access required.",
  },
  {
    q: "How is this different from carrier newsletters or Google Alerts?",
    a: "Newsletters bury fee changes inside marketing emails, and Google Alerts dump raw links with no context. Change Radar translates each relevant update into three blocks—what changed, confirmed vs. estimated store impact, and what to check next—with a link to the official notice.",
  },
  {
    q: "What happens during quiet weeks when nothing changes?",
    a: "You get zero filler alerts. If nothing relevant changed for your selected services, we stay quiet (or send a short 'All clear' check if you want peace of mind).",
  },
  {
    q: "Do I need a credit card for the 14-day free trial?",
    a: "No credit card is required to sign up and test Change Radar during the 14-day trial.",
  },
  {
    q: "What if we use a carrier or marketplace that isn't listed yet?",
    a: "Inside Monitored Services, you can submit a 1-click request for any carrier, 3PL, or channel (like Canada Post or Faire). We add new sources based directly on merchant requests.",
  },
];

export default function HomePage() {
  const carriers = SERVICE_CATALOG.filter((s) => s.category === "carrier");
  const platformAndPayments = SERVICE_CATALOG.filter(
    (s) => s.category === "platform" || s.category === "payment"
  );
  const marketplaces = SERVICE_CATALOG.filter(
    (s) => s.category === "marketplace"
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Radar className="h-4 w-4" />
            </span>
            <span>{SITE_CONFIG.productName}</span>
            <span className="hidden sm:inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
              Early Access · Built by {SITE_CONFIG.founderName}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900">
              How it works
            </a>
            <a href="#services" className="hover:text-slate-900">
              Covered Services
            </a>
            <a href="#pricing" className="hover:text-slate-900">
              Pricing
            </a>
            <a href="#faq" className="hover:text-slate-900">
              FAQ
            </a>
          </nav>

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

      <main className="flex-1">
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
                Change Radar watches USPS, UPS, FedEx, Shopify, and major
                marketplaces—turning critical updates into plain-English impacts
                and clear next steps.
              </p>

              <p className="mt-3 text-sm text-slate-600 max-w-xl">
                <strong className="text-slate-900">
                  No Shopify OAuth required:
                </strong>{" "}
                you pick your carriers, channels, and package weight ranges
                during setup so we filter out everything that doesn&apos;t apply
                to your store.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <span>Start 14-day free trial</span>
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
                  90-second setup, no card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Quiet weeks = zero filler alerts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Every alert linked to primary source
                </span>
              </div>
            </div>

            {/* Real Verified Carrier Alert Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
                      USPS
                    </span>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                      Action Needed
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    Real Notice · Oct 4 – Jan 17
                  </span>
                </div>

                <h3 className="text-base font-semibold text-slate-900">
                  USPS temporary peak-season parcel rates active through January
                  17, 2027
                </h3>

                <div className="mt-4 space-y-3 text-sm">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      1. What changed
                    </div>
                    <p className="text-slate-700">
                      USPS implemented temporary peak-season price increases on
                      retail and commercial domestic parcels—including{" "}
                      <strong>USPS Ground Advantage</strong>, Priority Mail,
                      Priority Mail Express, and Parcel Select—from October 4,
                      2026 through January 17, 2027 (12 a.m. CT).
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
                      Applies to domestic Ground Advantage &amp; Priority Mail
                      parcels (First-Class Mail stamps unaffected).{" "}
                      <span className="font-semibold text-sky-700">
                        Estimated:
                      </span>{" "}
                      Flat-rate or free-shipping margins stay compressed until
                      rates reset/transition on Jan 17, 2027.
                    </p>
                  </div>

                  <div className="rounded-lg bg-emerald-50/70 border border-emerald-100 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 mb-1">
                      3. What to do next
                    </div>
                    <p className="text-slate-800">
                      Compare actual label costs on your top 5 SKUs in Shopify
                      Shipping now, and review free-shipping thresholds on Jan
                      17, 2027 when seasonal rates expire and 2027 rates take
                      effect.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>Source: USPS Postal Explorer</span>
                  <a
                    href="https://pe.usps.com/PriceChange"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-800 font-semibold hover:underline"
                  >
                    View official USPS notice{" "}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works (3-Step Flow) */}
        <section
          id="how-it-works"
          className="border-t border-slate-200 bg-slate-50 py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-slate-900">
                How Change Radar works
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Set up in 90 seconds without connecting your Shopify store.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  1
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  Choose your services
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Pick the shipping carriers, sales channels, and package weight
                  ranges (&lt; 1 lb, 1–10 lb, &gt; 10 lb) your store uses.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  2
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  We monitor official sources
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  We watch official carrier rate notices, service alerts, and
                  seller policy updates—preserving the source link and excerpt
                  for every change.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                  3
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  Get plain-English alerts
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Receive focused digests (and instant alerts for urgent
                  disruptions) explaining what changed, how it affects your
                  profile, and what to check next.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Covered Carriers, Channels & Payment Services */}
        <section
          id="services"
          className="border-t border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-slate-900">
                Carriers, channels &amp; payment providers we cover
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Select only the services your store relies on. We track official
                rate updates, service disruptions, shipping SLAs, and seller
                policy changes across all 10 providers below.
              </p>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-3">
              {/* Shipping Carriers */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-4">
                  <Truck className="h-4 w-4 text-slate-700" />
                  <span>Shipping Carriers</span>
                </div>
                <div className="space-y-3">
                  {carriers.map((service) => (
                    <div
                      key={service.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-900">
                          {service.name}
                        </span>
                        <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                          Carrier
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Platform & Payments */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-4">
                  <CreditCard className="h-4 w-4 text-slate-700" />
                  <span>Platform &amp; Payments</span>
                </div>
                <div className="space-y-3">
                  {platformAndPayments.map((service) => (
                    <div
                      key={service.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-900">
                          {service.name}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-700">
                          {service.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Marketplaces */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-4">
                  <Store className="h-4 w-4 text-slate-700" />
                  <span>Sales Marketplaces</span>
                </div>
                <div className="space-y-3">
                  {marketplaces.map((service) => (
                    <div
                      key={service.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-900">
                          {service.name}
                        </span>
                        <span className="rounded bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-800">
                          Channel
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-2">
                <Package className="h-4 w-4 text-slate-500" />
                Filtered by your shipping geography (Domestic US vs.
                International) and parcel weight tiers (&lt; 1 lb, 1–10 lb, &gt;
                10 lb).
              </span>
              <Link
                href="/signup"
                className="font-semibold text-slate-900 underline"
              >
                Missing a carrier? Request it during setup →
              </Link>
            </div>
          </div>
        </section>

        {/* Positioning / Comparison */}
        <section className="border-t border-slate-200 bg-slate-50 py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Not a news feed. Not a noisy page diff.
            </h2>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Every alert answers three operational questions and clearly
              separates source-confirmed facts from store estimates.
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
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

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  vs. Uptime / HTML Monitors
                </div>
                <h3 className="mt-2 font-semibold text-slate-900">
                  Actionable, never raw diffs
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  We don&apos;t ping you when a footer copyright changes.
                  Updates are translated into concrete Shopify &amp; fulfillment
                  next steps.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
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

        {/* Pricing */}
        <section
          id="pricing"
          className="border-t border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center mb-10">
              <div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 mb-3">
                14-day free trial · No credit card required
              </div>
              <h2 className="text-2xl font-bold text-slate-900">
                Simple pricing for lean stores
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-2xl mx-auto">
                Small carrier changes add up quickly—for example, a{" "}
                <strong>$0.50 surcharge across 1,000 orders is $500</strong>,
                more than two years of the Starter plan.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/40 p-6 flex flex-col justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Starter
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold">$19</span>
                    <span className="text-sm text-slate-500">/month</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    For solo Shopify founders watching their core carriers.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Up to 4 providers</strong> from our 10-service
                        catalog (e.g., USPS, UPS, Shopify, Shopify Payments)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Weekly digest + instant urgent alerts</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Full source evidence &amp; history archive</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6">
                  <Link
                    href="/signup?plan=starter"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-900 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
                  >
                    <span>Start 14-day free trial</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-slate-500">
                    No credit card required · Cancel anytime
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 relative flex flex-col justify-between shadow-sm">
                <span className="absolute -top-3 right-5 rounded-full bg-slate-900 px-3 py-0.5 text-xs font-medium text-white">
                  Multi-Channel
                </span>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Growth
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold">$49</span>
                    <span className="text-sm text-slate-500">/month</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    For stores shipping across multiple carriers and
                    marketplaces.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>All 10 providers</strong> in our catalog (plus
                        new carriers/channels as added)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Daily or weekly digests + team routing</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Priority new carrier/marketplace requests</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6">
                  <Link
                    href="/signup?plan=growth"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    <span>Start 14-day free trial</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-slate-500">
                    No credit card required · Cancel anytime
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">
                What counts as one service?
              </strong>{" "}
              One provider from the catalog above equals 1 service—for example,{" "}
              <strong>UPS = 1 service</strong> (covering UPS Ground, Air, and
              surcharges together, not billed separately),{" "}
              <strong>USPS = 1</strong>, <strong>Shopify = 1</strong>, and{" "}
              <strong>Etsy = 1</strong>.
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" />
                Does not replace legal/tax advice or compute exact SKU
                P&amp;L.
              </span>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-slate-200 bg-slate-50 py-14"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Frequently asked questions
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.q}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Trust Signals */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <Radar className="h-3.5 w-3.5" />
                </span>
                <span>{SITE_CONFIG.productName}</span>
                <span className="text-xs font-normal text-slate-500">
                  · Built by {SITE_CONFIG.founderName}
                </span>
              </div>
              <p className="text-xs text-slate-500 max-w-md">
                External change intelligence for small Shopify merchants
                shipping physical goods.{" "}
                <span className="text-slate-600">
                  changeradar.online · app.changeradar.online
                </span>
              </p>
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 underline"
              >
                <Mail className="h-3.5 w-3.5" />
                {SITE_CONFIG.contactEmail}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <a href="#how-it-works" className="hover:text-slate-900">
                How it works
              </a>
              <a href="#services" className="hover:text-slate-900">
                Covered Services
              </a>
              <a href="#pricing" className="hover:text-slate-900">
                Pricing
              </a>
              <a href="#faq" className="hover:text-slate-900">
                FAQ
              </a>
              <Link href="/privacy" className="hover:text-slate-900">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-slate-900">
                Terms of Service
              </Link>
              <Link href="/login" className="hover:text-slate-900">
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
