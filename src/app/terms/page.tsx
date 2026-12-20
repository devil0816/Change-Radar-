import Link from "next/link";
import { ArrowLeft, Radar } from "lucide-react";
import { SITE_CONFIG } from "@/lib/siteConfig";

export default function TermsPage() {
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
            <h1 className="text-2xl font-bold text-slate-900">
              Terms of Service
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Last updated: {SITE_CONFIG.lastUpdated} · Built by{" "}
              {SITE_CONFIG.founderName}
            </p>
          </div>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              1. Early Access Service Scope
            </h2>
            <p>
              Change Radar monitors selected public carrier, platform, and
              marketplace notices and translates them into concise operational
              summaries. While we preserve source excerpts and direct links for
              every alert, external providers may change terms or pages without
              notice, and Change Radar does not guarantee 100% coverage of all
              private, negotiated, or regional rate changes.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              2. Informational Use Only
            </h2>
            <p>
              Alerts and suggested next steps are operational guidance for store
              owners—not legal, tax, customs, or financial advice. Always review
              the linked primary source before making pricing or compliance
              decisions.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              3. Free Trial &amp; Cancellation
            </h2>
            <p>
              New accounts start with a 14-day free trial with no credit card
              required. Paid plans (Starter and Growth) can be canceled anytime
              with no long-term contracts.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              4. Contact
            </h2>
            <p>
              Questions about these terms? Reach{" "}
              {SITE_CONFIG.founderName} at{" "}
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
