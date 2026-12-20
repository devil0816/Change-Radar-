import Link from "next/link";
import { AlertTriangle, ArrowLeft, Radar } from "lucide-react";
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
              <Radar className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{SITE_CONFIG.productName}</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 space-y-6">
          <div
            role="note"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900"
          >
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-amber-700 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <strong>Draft notice:</strong> These Terms of Service are a
              plain-English first draft written to match the current Change
              Radar product. They need review by a lawyer before launch.
            </div>
          </div>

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
              1. What Change Radar provides
            </h2>
            <p>
              Change Radar monitors selected public pages and feeds for the
              shipping carriers, sales channels, and payment providers in our
              catalog, preserves source snapshots, and summarizes updates into
              plain-English alerts. Third-party providers can change pages,
              block automated checks, or issue private contract terms without
              public notice, so Change Radar does not guarantee uninterrupted
              monitoring or 100% coverage of every change.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              2. Not legal, tax, or financial advice
            </h2>
            <p>
              Alerts, impact estimates, and suggested next steps are provided
              for general operational awareness only. They do not replace legal,
              tax, customs, or accounting advice and do not compute exact
              SKU-level profit and loss. Always verify the linked official
              source before changing pricing, shipping rates, or store policies.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              3. Free trial, billing, and cancellation
            </h2>
            <p>
              You can sign up for a 14-day free trial without providing a
              credit card. Automated billing is not yet enabled inside the
              application; if we introduce paid subscriptions through a
              third-party payment provider, we will ask you to opt in before
              charging you. You may pause notifications anytime in Profile &amp;
              Alerts or email us to cancel and delete your account.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              4. Account responsibilities &amp; limitation of liability
            </h2>
            <p>
              You are responsible for keeping your login password secure and
              providing accurate store profile selections. To the extent
              permitted by law, Change Radar is provided &ldquo;as is&rdquo;
              during early access without warranties of any kind, and we are not
              liable for indirect losses, missed shipping surcharges, carrier
              delays, or marketplace enforcement actions.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              5. Contact
            </h2>
            <p>
              Questions about these terms? Contact {SITE_CONFIG.founderName} at{" "}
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
