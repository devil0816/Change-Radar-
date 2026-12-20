import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Mail,
  Radar,
  Store,
  Truck,
} from "lucide-react";
import { DemoLoginButton } from "@/components/DemoLoginButton";
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion";
import { SERVICE_CATALOG } from "@/lib/catalog";
import { SITE_CONFIG } from "@/lib/siteConfig";

const FAQS: FaqItem[] = [
  {
    q: "How do you know which changes affect my store?",
    a: "During setup, you select the specific services you use, your shipping region (Domestic US only or Domestic US + International), and your typical parcel weight tiers (< 1 lb, 1–10 lb, > 10 lb). We match each published alert against your selections so you only see updates tied to your profile.",
  },
  {
    q: "Where do alerts come from?",
    a: "Change Radar checks the official public URLs, RSS feeds, and service-alert pages for each provider in our catalog. Whenever we capture an update, we save a timestamped snapshot and excerpt from the source so you can verify the original notice directly.",
  },
  {
    q: "How fast do alerts arrive?",
    a: "Delivery timing depends on when our scheduled source checks run, operator review for accuracy, and the notification schedule you choose (weekly digest, daily summary, or urgent-only). If you enable instant alerts for urgent disruptions, we send those as soon as an urgent notice is published. We do not guarantee real-time or sub-hour delivery.",
  },
  {
    q: "Do I need to connect my Shopify store or grant Shopify access?",
    a: "No. Change Radar does not use Shopify OAuth and never asks for access to your Shopify admin, orders, or customer records. You choose your carriers, sales channels, payment providers, and package weights directly during setup.",
  },
  {
    q: "What happens after the 14-day free trial?",
    a: "You start with full access without entering a credit card. Automated billing is not enabled inside the app yet; before any paid plan begins, we will contact you by email with payment options so you can choose Starter, Growth, or opt out.",
  },
  {
    q: "How do I cancel?",
    a: "Because no card is collected at signup, you will never be charged automatically during the trial. You can pause all email notifications anytime under Profile & Alerts, or email support@changeradar.online to close and delete your account.",
  },
  {
    q: "What data do you store?",
    a: "We store your store name, login email, salted password hash, session token, selected services, shipping region and weight tiers, notification preferences, alert feedback (Resolved, Needs follow-up, or Not relevant), email delivery logs, and any custom service requests you submit.",
  },
  {
    q: "Is this legal or tax advice?",
    a: "No. Change Radar summarizes official carrier, sales channel, and payment notices for operational awareness and links to the original source. It does not replace legal, tax, or accounting advice and does not compute exact SKU-level profit and loss.",
  },
];

export default function HomePage() {
  const supportedServices = SERVICE_CATALOG.filter((s) => s.mvpIncluded);
  const shippingCarriers = supportedServices.filter(
    (s) => s.category === "carrier"
  );
  const salesChannels = supportedServices.filter(
    (s) => s.category === "platform" || s.category === "marketplace"
  );
  const paymentProviders = supportedServices.filter(
    (s) => s.category === "payment"
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Radar className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{SITE_CONFIG.productName}</span>
            <span className="hidden sm:inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
              Early Access · Built by {SITE_CONFIG.founderName}
            </span>
          </div>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a href="#services" className="hover:text-slate-900">
              What we watch
            </a>
            <a href="#how-it-works" className="hover:text-slate-900">
              How it works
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
        {/* Hero & Real Alert Preview */}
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
                payment providers your Shopify store relies on—turning critical
                updates into plain-English impacts and clear next steps.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <span>Start 14-day free trial</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <DemoLoginButton
                  role="merchant"
                  label="Explore live demo store"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                />
              </div>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  No Shopify OAuth required — pick your carriers and weight
                  ranges during setup
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  Every alert links to the primary source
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
                      Action needed
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    Real notice · Oct 4 – Jan 17
                  </span>
                </div>

                <h2 className="text-base font-semibold text-slate-900">
                  USPS temporary peak-season parcel rates active through January
                  17, 2027
                </h2>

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
                      rates reset or transition on Jan 17, 2027.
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
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 1. Supported Services Section */}
        <section
          id="services"
          className="border-t border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-slate-900">
                What Change Radar watches
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                We monitor official updates across these {supportedServices.length}{" "}
                supported services. Pick only the ones your store uses.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {/* Shipping carriers */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
                  <Truck className="h-4 w-4 text-slate-700" aria-hidden="true" />
                  <span>Shipping carriers</span>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {shippingCarriers.map((service) => (
                    <li key={service.id}>
                      <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800">
                        {service.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sales channels */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
                  <Store className="h-4 w-4 text-slate-700" aria-hidden="true" />
                  <span>Sales channels</span>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {salesChannels.map((service) => (
                    <li key={service.id}>
                      <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800">
                        {service.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment providers */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
                  <CreditCard
                    className="h-4 w-4 text-slate-700"
                    aria-hidden="true"
                  />
                  <span>Payment providers</span>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {paymentProviders.map((service) => (
                    <li key={service.id}>
                      <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800">
                        {service.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-6 text-sm text-slate-600">
              Don&apos;t see yours?{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}?subject=Service%20request%20for%20Change%20Radar`}
                className="font-semibold text-slate-900 underline hover:text-slate-700"
              >
                Tell us and we&apos;ll add it.
              </a>
            </p>
          </div>
        </section>

        {/* 2. How It Works Section */}
        <section
          id="how-it-works"
          className="border-t border-slate-200 bg-slate-50 py-14"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-slate-900">
                How it works
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Get relevant change alerts in three steps without connecting your
                Shopify store.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  1
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  Pick your services
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Choose the shipping carriers, sales channels, payment
                  providers, and package weight tiers you use. No Shopify login
                  needed.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  2
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  We watch official sources
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  We monitor official carrier, channel, and payment notices and
                  keep timestamped snapshots of the original source text and
                  link.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                  3
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  You get a clear alert
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Each alert tells you what changed, how it may affect your
                  store, and what to do next—without noisy news filler.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Positioning / Comparison Section */}
        <section className="border-t border-slate-200 bg-white py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Not a news feed. Not a noisy page diff.
            </h2>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Every alert answers three operational questions and clearly
              separates source-confirmed facts from store estimates.
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  vs. News aggregators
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
                  vs. Uptime / HTML monitors
                </div>
                <h3 className="mt-2 font-semibold text-slate-900">
                  Actionable, never raw diffs
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  We don&apos;t ping you when a footer copyright changes. We
                  translate updates into concrete Shopify and fulfillment next
                  steps.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  vs. Ops consultants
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

        {/* 3. Pricing Section */}
        <section
          id="pricing"
          className="border-t border-slate-200 bg-slate-50 py-14"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-slate-900">
                Simple pricing for lean stores
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto">
                A $0.50 surcharge you miss on 1,000 orders costs you $500.
              </p>
              <p className="mt-2 text-xs font-semibold text-emerald-800">
                14-day free trial. No credit card required. Cancel anytime.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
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
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        Up to 4 monitored services from our catalog (for
                        example, UPS + USPS + Shopify &amp; Shopify Shipping +
                        Shopify Payments)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>Weekly digest + instant urgent alerts</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>Full source evidence &amp; history archive</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6">
                  <Link
                    href="/signup"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-900 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
                  >
                    <span>Start 14-day free trial</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-slate-500">
                    No credit card required. Cancel anytime.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 relative flex flex-col justify-between shadow-sm">
                <span className="absolute -top-3 right-5 rounded-full bg-slate-900 px-3 py-0.5 text-xs font-medium text-white">
                  Multi-channel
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
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        All {supportedServices.length} monitored services in the
                        catalog (plus new ones we add)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>Daily or weekly digests</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>Priority new carrier &amp; channel requests</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6">
                  <Link
                    href="/signup"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    <span>Start 14-day free trial</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <p className="mt-2 text-center text-[11px] text-slate-500">
                    No credit card required. Cancel anytime.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 leading-relaxed">
              <strong className="text-slate-900">
                What counts as one monitored service?
              </strong>{" "}
              Each provider entry in &ldquo;What Change Radar watches&rdquo;
              counts as one service. For example, <strong>UPS</strong> counts as
              1 service (covering Ground, Air, and surcharges together—not
              billed separately), <strong>USPS</strong> counts as 1,{" "}
              <strong>Shopify &amp; Shopify Shipping</strong> counts as 1, and{" "}
              <strong>Etsy</strong> counts as 1.
            </div>
          </div>
        </section>

        {/* 4. FAQ Section (Accessible Accordion) */}
        <section
          id="faq"
          className="border-t border-slate-200 bg-white py-14"
        >
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Frequently asked questions
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Plain-English answers about how Change Radar works and what we
              store.
            </p>
            <div className="mt-6">
              <FaqAccordion items={FAQS} />
            </div>
          </div>
        </section>
      </main>

      {/* 5. Footer */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <Radar className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{SITE_CONFIG.productName}</span>
                <span className="text-xs font-normal text-slate-500">
                  · Built by {SITE_CONFIG.founderName}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Does not replace legal/tax advice or compute exact SKU P&amp;L.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-slate-900"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Contact ({SITE_CONFIG.contactEmail})
              </a>
              <Link href="/privacy" className="hover:text-slate-900">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-slate-900">
                Terms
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
