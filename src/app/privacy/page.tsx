import Link from "next/link";
import { AlertTriangle, ArrowLeft, Radar } from "lucide-react";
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
              <strong>Draft notice:</strong> This Privacy Policy is a plain-English
              first draft based on what the Change Radar application currently
              collects and stores. It needs review by a lawyer before launch.
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">Privacy Policy</h1>
            <p className="mt-1 text-xs text-slate-500">
              Last updated: {SITE_CONFIG.lastUpdated} · Built by{" "}
              {SITE_CONFIG.founderName}
            </p>
          </div>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              1. Information we collect
            </h2>
            <p>
              Change Radar collects only the data you submit when creating an
              account and using the service:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Account details:</strong> your store name, login email
                address, and a salted password hash (<code>scrypt</code>). We do
                not store plain-text passwords.
              </li>
              <li>
                <strong>Monitoring profile:</strong> your selected carriers,
                sales channels, payment providers, shipping geography (Domestic
                US or Domestic US + International), package weight tiers, and
                notification email/cadence preferences.
              </li>
              <li>
                <strong>Alert activity and feedback:</strong> alert statuses
                you set (Unread, Needs follow-up, Resolved, or Not relevant),
                dismissal reasons, checklist ticks, and any custom service
                requests you submit.
              </li>
              <li>
                <strong>Email delivery records:</strong> copies of generated
                digest and urgent-alert emails logged in our database outbox.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              2. Information we do not collect
            </h2>
            <p>
              Change Radar does not use Shopify OAuth and does not connect to
              your Shopify admin. We do not collect or access your customer
              names, customer shipping addresses, order records, or store
              revenue.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              3. Cookies, email delivery, and billing
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Session cookie:</strong> We set one HTTP-only cookie (
                <code>cr_session</code>) to keep you signed in. We do not run
                third-party advertising trackers.
              </li>
              <li>
                <strong>Email delivery:</strong> When live email delivery is
                enabled, your notification email address and alert email content
                are sent through our email delivery provider (Resend).
              </li>
              <li>
                <strong>Billing:</strong> No payment card or billing provider
                is connected during the free trial. If we later introduce paid
                billing through a third-party payment provider, that provider
                will process and store your payment details under its own
                privacy policy rather than on Change Radar servers.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              4. How we use your data
            </h2>
            <p>
              We use your information solely to authenticate your account, match
              published external change alerts to your store profile, send the
              notifications you configured, and improve alert relevance based on
              your dismissal feedback. We do not sell your data.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-semibold text-slate-900">
              5. Retention, deletion, and contact
            </h2>
            <p>
              We keep your account and profile data while your account remains
              active. You can pause email notifications anytime on the Profile
              &amp; Alerts page. To request a copy or full deletion of your
              account data, email{" "}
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
