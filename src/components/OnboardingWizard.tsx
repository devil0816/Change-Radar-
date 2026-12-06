"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Radar } from "lucide-react";
import {
  PACKAGE_TIER_LABELS,
  SERVICE_CATALOG,
  SHIPPING_SCOPE_LABELS,
} from "@/lib/catalog";
import type {
  DigestFrequency,
  MerchantProfile,
  PackageTier,
  ServiceId,
  ShippingScope,
} from "@/lib/types";

export function OnboardingWizard({
  storeName,
  initialProfile,
}: {
  storeName: string;
  initialProfile: MerchantProfile;
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<ServiceId[]>(initialProfile.services);
  const [shippingScope, setShippingScope] = useState<ShippingScope>(
    initialProfile.shippingScope
  );
  const [packageTiers, setPackageTiers] = useState<PackageTier[]>(
    initialProfile.packageTiers
  );
  const [digestFrequency, setDigestFrequency] = useState<DigestFrequency>(
    initialProfile.digestFrequency
  );
  const [digestDay, setDigestDay] = useState(initialProfile.digestDay);
  const [instantUrgent, setInstantUrgent] = useState(
    initialProfile.instantUrgent
  );
  const [notificationEmail, setNotificationEmail] = useState(
    initialProfile.notificationEmail
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const carriers = SERVICE_CATALOG.filter((s) => s.category === "carrier");
  const channelsAndPayments = SERVICE_CATALOG.filter(
    (s) => s.category !== "carrier"
  );

  function toggleService(id: ServiceId) {
    setServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleTier(tier: PackageTier) {
    setPackageTiers((prev) =>
      prev.includes(tier)
        ? prev.filter((item) => item !== tier)
        : [...prev, tier]
    );
  }

  async function handleFinish() {
    setError(null);
    if (services.length === 0) {
      setError("Please select at least one carrier or service.");
      return;
    }
    if (packageTiers.length === 0) {
      setError("Please select at least one package weight tier.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          onboardingCompleted: true,
          services,
          shippingScope,
          packageTiers,
          digestFrequency,
          digestDay,
          instantUrgent,
          notificationEmail,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save setup.");
        return;
      }
      router.push("/inbox");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Radar className="h-4 w-4" />
            </span>
            <span>Change Radar Setup — {storeName}</span>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Question {step} of 4
          </span>
        </div>

        <div className="mb-6 grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((num) => (
            <div
              key={num}
              className={`h-1.5 rounded-full transition ${
                num <= step ? "bg-slate-900" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                1. Which shipping carriers do you use?
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                We only monitor carriers you ship with so you never see unrelated
                rate or delay noise.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {carriers.map((c) => {
                  const active = services.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleService(c.id)}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-slate-900 bg-slate-900/5"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900 text-sm">
                          {c.name}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {c.shortDescription}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                2. Which sales channels &amp; payment providers matter?
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Include secondary marketplaces or payment tools where a policy
                shift could delay payouts or listings.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {channelsAndPayments.map((c) => {
                  const active = services.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleService(c.id)}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-slate-900 bg-slate-900/5"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900 text-sm">
                          {c.name}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {c.shortDescription}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  3. Where and what sizes do you ship?
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Helps us filter out international customs alerts or oversized
                  freight surcharges that don&apos;t fit your parcels.
                </p>
              </div>

              <div>
                <div className="text-sm font-semibold text-slate-800 mb-2">
                  Shipping geography
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    Object.entries(SHIPPING_SCOPE_LABELS) as [
                      ShippingScope,
                      string
                    ][]
                  ).map(([scopeKey, label]) => (
                    <button
                      key={scopeKey}
                      type="button"
                      onClick={() => setShippingScope(scopeKey)}
                      className={`rounded-xl border p-3.5 text-left text-sm font-medium transition ${
                        shippingScope === scopeKey
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold text-slate-800 mb-2">
                  Typical package weights (select all that apply)
                </div>
                <div className="grid gap-2.5">
                  {(
                    Object.entries(PACKAGE_TIER_LABELS) as [
                      PackageTier,
                      string
                    ][]
                  ).map(([tierKey, label]) => {
                    const active = packageTiers.includes(tierKey);
                    return (
                      <button
                        key={tierKey}
                        type="button"
                        onClick={() => toggleTier(tierKey)}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition ${
                          active
                            ? "border-slate-900 bg-slate-900/5 text-slate-900"
                            : "border-slate-200 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded border ${
                            active
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-bold text-slate-900">
                  4. How should we notify you?
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Default is calm: one weekly digest (skipped if nothing changed)
                  plus instant alerts only for urgent carrier disruptions.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Notification email
                </label>
                <input
                  type="email"
                  value={notificationEmail}
                  onChange={(e) => setNotificationEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Regular digest cadence
                  </label>
                  <select
                    value={digestFrequency}
                    onChange={(e) =>
                      setDigestFrequency(e.target.value as DigestFrequency)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="weekly">Weekly digest (Recommended)</option>
                    <option value="daily">Daily summary</option>
                    <option value="urgent_only">Urgent disruptions only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Preferred digest day
                  </label>
                  <select
                    value={digestDay}
                    onChange={(e) => setDigestDay(e.target.value)}
                    disabled={digestFrequency !== "weekly"}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white disabled:opacity-50"
                  >
                    <option value="monday">Monday morning</option>
                    <option value="tuesday">Tuesday morning</option>
                    <option value="thursday">Thursday morning</option>
                  </select>
                </div>
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={instantUrgent}
                  onChange={(e) => setInstantUrgent(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300"
                />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Send instant email for Urgent carrier disruptions
                  </div>
                  <div className="text-xs text-slate-500">
                    Used sparingly—only for severe hub outages or immediate
                    service-guarantee suspensions.
                  </div>
                </div>
              </label>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                ← Back
              </button>
            ) : (
              <span />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={saving}
                className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? "Activating radar..." : "Finish & open Alert Inbox →"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
