"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  ThumbsDown,
} from "lucide-react";
import {
  ConfidenceBadge,
  ServiceBadge,
  UrgencyBadge,
} from "@/components/Badges";
import { NOT_RELEVANT_LABELS } from "@/lib/catalog";
import type {
  AlertStatus,
  EnrichedMerchantAlert,
  NotRelevantReason,
} from "@/lib/types";

export function AlertDetailClient({
  initialAlert,
}: {
  initialAlert: EnrichedMerchantAlert;
}) {
  const [alert, setAlert] = useState<EnrichedMerchantAlert>(initialAlert);
  const [saving, setSaving] = useState(false);

  async function patchState(payload: {
    status?: AlertStatus;
    notRelevantReason?: NotRelevantReason | null;
    checklistDone?: number[];
  }) {
    setSaving(true);
    try {
      const res = await fetch(`/api/alerts/${alert.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as { alert: EnrichedMerchantAlert };
        setAlert(data.alert);
      }
    } finally {
      setSaving(false);
    }
  }

  function toggleStep(idx: number) {
    const exists = alert.checklistDone.includes(idx);
    const next = exists
      ? alert.checklistDone.filter((i) => i !== idx)
      : [...alert.checklistDone, idx];
    void patchState({ checklistDone: next });
  }

  return (
    <div className="space-y-6">
      <Link
        href="/inbox"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Alert Inbox
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main 3-Question Briefing */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <ServiceBadge serviceId={alert.serviceId} />
              <UrgencyBadge urgency={alert.urgency} />
              <ConfidenceBadge confidence={alert.confidence} />
              {alert.isSample && (
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                  Illustrative Sample
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-slate-900 leading-snug">
              {alert.title}
            </h1>

            <div className="mt-2 text-xs text-slate-500">
              Effective date / deadline:{" "}
              <span className="font-semibold text-slate-700">
                {alert.effectiveDate}
              </span>
            </div>

            {/* 1. What changed */}
            <section className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                1. What changed?
              </h2>
              <ul className="space-y-2 text-sm text-slate-800 list-disc pl-5">
                {alert.whatChanged.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            </section>

            {/* 2. How might it affect your store */}
            <section className="mt-4 rounded-xl border border-slate-200 p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                2. How might it affect your store?
              </h2>

              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3 text-sm">
                <div className="text-xs font-semibold text-emerald-800 mb-1">
                  Confirmed by Source &amp; Profile
                </div>
                <p className="text-slate-800">{alert.confirmedImpact}</p>
              </div>

              <div className="rounded-lg bg-sky-50/70 border border-sky-200 p-3 text-sm">
                <div className="text-xs font-semibold text-sky-800 mb-1">
                  Estimated Impact (Uncertain / Conditional)
                </div>
                <p className="text-slate-800">{alert.estimatedImpact}</p>
              </div>
            </section>

            {/* 3. What to do next */}
            <section className="mt-4 rounded-xl bg-emerald-50/40 border border-emerald-200 p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3">
                3. What should you do next?
              </h2>
              <div className="space-y-2.5">
                {alert.nextSteps.map((stepText, idx) => {
                  const checked = alert.checklistDone.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className={`w-full flex items-start gap-3 rounded-lg border p-3 text-left text-sm transition ${
                        checked
                          ? "border-emerald-300 bg-white text-slate-500 line-through"
                          : "border-emerald-200 bg-white text-slate-900 hover:border-emerald-400"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                          checked
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span>{stepText}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>

        {/* Right Rail: Status Controls & Verifiable Source Evidence */}
        <div className="lg:col-span-4 space-y-5">
          {/* Status / Feedback */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="text-sm font-semibold text-slate-900">
              Your Status
            </div>
            <div className="text-xs text-slate-500">
              Current state:{" "}
              <span className="font-semibold text-slate-800 uppercase">
                {alert.merchantStatus.replace("_", " ")}
              </span>
            </div>

            <div className="grid gap-2 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => patchState({ status: "resolved" })}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  alert.merchantStatus === "resolved"
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {alert.merchantStatus === "resolved"
                  ? "Resolved"
                  : "Mark Resolved"}
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => patchState({ status: "needs_followup" })}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  alert.merchantStatus === "needs_followup"
                    ? "border-sky-500 bg-sky-50 text-sky-800"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Bookmark className="h-4 w-4" />
                Needs Follow-up
              </button>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-2">
                <ThumbsDown className="h-3.5 w-3.5" />
                Not relevant? Tell us why:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  Object.entries(NOT_RELEVANT_LABELS) as [
                    NotRelevantReason,
                    string
                  ][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      patchState({
                        status: "not_relevant",
                        notRelevantReason: key,
                      })
                    }
                    className={`rounded-md border px-2.5 py-1 text-xs transition ${
                      alert.notRelevantReason === key
                        ? "border-rose-300 bg-rose-50 font-semibold text-rose-800"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Verify Source Evidence */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-slate-600" />
              Verify Source Evidence
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <div>
                <strong>Publisher:</strong> {alert.sourceName}
              </div>
              <div>
                <strong>Captured:</strong>{" "}
                {new Date(alert.sourceCapturedAt).toLocaleString()}
              </div>
            </div>

            <blockquote className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 font-mono">
              {alert.sourceExcerpt}
            </blockquote>

            <a
              href={alert.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Open original official notice
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
