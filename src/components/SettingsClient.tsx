"use client";

import { useState } from "react";
import { Check, Mail, Send } from "lucide-react";
import { PACKAGE_TIER_LABELS, SHIPPING_SCOPE_LABELS } from "@/lib/catalog";
import type {
  DigestFrequency,
  EmailOutboxEntry,
  MerchantProfile,
  PackageTier,
  ShippingScope,
  UserRecord,
} from "@/lib/types";

export function SettingsClient({
  user,
  initialProfile,
  initialOutbox,
}: {
  user: UserRecord;
  initialProfile: MerchantProfile;
  initialOutbox: EmailOutboxEntry[];
}) {
  const [storeName, setStoreName] = useState(user.storeName);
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
  const [paused, setPaused] = useState(initialProfile.paused);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [outbox, setOutbox] = useState<EmailOutboxEntry[]>(initialOutbox);
  const [selectedEmail, setSelectedEmail] = useState<EmailOutboxEntry | null>(
    initialOutbox[0] ?? null
  );
  const [generatingEmail, setGeneratingEmail] = useState(false);

  function toggleTier(tier: PackageTier) {
    setPackageTiers((prev) =>
      prev.includes(tier) ? prev.filter((t) => t !== tier) : [...prev, tier]
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName,
          shippingScope,
          packageTiers,
          digestFrequency,
          digestDay,
          instantUrgent,
          notificationEmail,
          paused,
        }),
      });
      if (res.ok) {
        setSavedMsg("Profile and notification preferences saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function generateDigest(kind: "weekly_digest" | "instant_urgent") {
    setGeneratingEmail(true);
    try {
      const res = await fetch("/api/digest/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      if (res.ok) {
        const data = (await res.json()) as { email: EmailOutboxEntry };
        setOutbox((prev) => [data.email, ...prev]);
        setSelectedEmail(data.email);
      }
    } finally {
      setGeneratingEmail(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Business Profile &amp; Notifications
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your shipping profile accurate so Change Radar filters out
          irrelevant weight tiers and regions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
        >
          {savedMsg && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              {savedMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Store name
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Shipping geography
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                Object.entries(SHIPPING_SCOPE_LABELS) as [
                  ShippingScope,
                  string
                ][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setShippingScope(key)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium text-left ${
                    shippingScope === key
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Typical package weight tiers
            </label>
            <div className="space-y-2">
              {(
                Object.entries(PACKAGE_TIER_LABELS) as [PackageTier, string][]
              ).map(([key, label]) => {
                const active = packageTiers.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleTier(key)}
                    className={`w-full flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium text-left ${
                      active
                        ? "border-slate-900 bg-slate-900/5 text-slate-900"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-4">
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

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Digest cadence
                </label>
                <select
                  value={digestFrequency}
                  onChange={(e) =>
                    setDigestFrequency(e.target.value as DigestFrequency)
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="weekly">Weekly digest</option>
                  <option value="daily">Daily digest</option>
                  <option value="urgent_only">Urgent only</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Weekly digest day
                </label>
                <select
                  value={digestDay}
                  onChange={(e) => setDigestDay(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="monday">Monday</option>
                  <option value="tuesday">Tuesday</option>
                  <option value="thursday">Thursday</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={instantUrgent}
                onChange={(e) => setInstantUrgent(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Instant email for Urgent disruptions
            </label>

            <label className="flex items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={paused}
                onChange={(e) => setPaused(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Pause all email notifications (vacation mode)
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>

        {/* Digest Email Preview & Simulated Outbox */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <Mail className="h-4 w-4 text-slate-600" />
              <span>Digest Email Preview &amp; Outbox</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={generatingEmail}
                onClick={() => generateDigest("weekly_digest")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Generate Weekly Digest
              </button>
              <button
                type="button"
                disabled={generatingEmail}
                onClick={() => generateDigest("instant_urgent")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                Test Urgent Alert
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Simulated local outbox for testing email formatting and zero-spam
            quiet-week behavior without external SMTP credentials.
          </p>

          {outbox.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {outbox.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedEmail(item)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs text-left ${
                    selectedEmail?.id === item.id
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="font-medium truncate max-w-[180px]">
                    {item.kind === "instant_urgent" ? "Urgent" : "Digest"}:{" "}
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </button>
              ))}
            </div>
          )}

          {selectedEmail ? (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-100 px-4 py-2.5 text-xs text-slate-600 space-y-0.5 border-b border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    <strong>To:</strong> {selectedEmail.emailTo}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      selectedEmail.deliveryStatus === "sent"
                        ? "bg-emerald-100 text-emerald-800"
                        : selectedEmail.deliveryStatus === "failed"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {selectedEmail.deliveryStatus === "sent"
                      ? "Sent via Resend"
                      : selectedEmail.deliveryStatus === "failed"
                      ? "Send failed"
                      : "Simulated (no RESEND_API_KEY)"}
                  </span>
                </div>
                <div>
                  <strong>Subject:</strong> {selectedEmail.subject}
                </div>
                {selectedEmail.deliveryError && (
                  <div className="text-rose-700">
                    <strong>Error:</strong> {selectedEmail.deliveryError}
                  </div>
                )}
              </div>
              <div
                className="bg-white p-2 max-h-[420px] overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: selectedEmail.htmlBody }}
              />
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
              Click <strong>Generate Weekly Digest</strong> above to preview the
              exact email Change Radar sends to {notificationEmail}.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
