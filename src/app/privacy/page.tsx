import Link from "next/link";
import { ArrowLeft, Radar } from "lucide-react";
import { SITE_CONFIG } from "@/lib/siteConfig";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Radar className="h-4 w-4" />
            </span>
            <span>{SITE_CONFIG.productName}</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Privacy Policy</h1>
            <p className="mt-1 text-xs text-slate-500">
              Last updated: {SITE_CONFIG.lastUpdated} · Built by{" "}
              {SITE_CONFIG.founderName}
            </p>
          </div>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              1. What information we collect
            </h2>
            <p>
              Change Radar collects only the minimum details needed to filter
              carrier and platform updates for your store:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Account details:</strong> your store name, login email,
                and a salted password hash (`scrypt`).
              </li>
              <li>
                <strong>Shipping profile:</strong> the carriers, sales
                channels, shipping regions, and package weight ranges you select
                during setup.
              </li>
              <li>
                <strong>Alert actions &amp; feedback:</strong> whether you mark
                an alert as Resolved, Needs Follow-up, or Not Relevant so we can
                reduce noise.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              2. What we do NOT collect
            </h2>
            <p>
              Change Radar does not require Shopify OAuth in this release. We do{" "}
              <strong>not</strong> access your Shopify admin, customer names,
              customer shipping addresses, order history, or store revenue.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              3. Cookies &amp; email delivery
            </h2>
            <p>
              We use a single HTTP-only session cookie (`cr_session`) to keep
              you signed in. We do not run third-party ad trackers. When email
              delivery is enabled, your notification email and digest contents
              are transmitted through our email delivery provider (Resend).
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              4. Data deletion &amp; contact
            </h2>
            <p>
              You can pause notifications anytime from Profile &amp; Alerts, or
              request full account deletion by emailing{" "}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-slate-900 underline"
              >
                {SITE_CONFIG.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
