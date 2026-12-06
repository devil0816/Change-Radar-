"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  XCircle,
} from "lucide-react";
import {
  ConfidenceBadge,
  ServiceBadge,
  UrgencyBadge,
} from "@/components/Badges";
import { SERVICE_CATALOG } from "@/lib/catalog";
import type {
  ConfidenceLevel,
  RadarAlert,
  ServiceId,
  ServiceRequestRecord,
  SourceSnapshot,
  UrgencyLevel,
} from "@/lib/types";

export function OperatorClient({
  initialAlerts,
  initialSnapshots,
  initialRequests,
}: {
  initialAlerts: RadarAlert[];
  initialSnapshots: SourceSnapshot[];
  initialRequests: ServiceRequestRecord[];
}) {
  const [alerts, setAlerts] = useState<RadarAlert[]>(initialAlerts);
  const [snapshots, setSnapshots] =
    useState<SourceSnapshot[]>(initialSnapshots);
  const [checking, setChecking] = useState(false);
  const [checkSummary, setCheckSummary] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editEffective, setEditEffective] = useState("");
  const [editConfirmed, setEditConfirmed] = useState("");
  const [editEstimated, setEditEstimated] = useState("");
  const [editNextStep, setEditNextStep] = useState("");

  // Manual Concierge Draft Form
  const [showNewDraft, setShowNewDraft] = useState(false);
  const [serviceId, setServiceId] = useState<ServiceId>("usps");
  const [title, setTitle] = useState("");
  const [urgency, setUrgency] = useState<UrgencyLevel>("action_needed");
  const [confidence, setConfidence] = useState<ConfidenceLevel>("confirmed");
  const [effectiveDate, setEffectiveDate] = useState("");
  const [whatChangedText, setWhatChangedText] = useState("");
  const [confirmedImpact, setConfirmedImpact] = useState("");
  const [estimatedImpact, setEstimatedImpact] = useState("");
  const [nextStepText, setNextStepText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceExcerpt, setSourceExcerpt] = useState("");
  const [creating, setCreating] = useState(false);

  async function runSourceCheck(singleServiceId?: ServiceId) {
    setChecking(true);
    setCheckSummary(null);
    try {
      const res = await fetch("/api/operator/check-sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          singleServiceId ? { serviceId: singleServiceId } : {}
        ),
      });
      if (res.ok) {
        const queueRes = await fetch("/api/operator/queue");
        if (queueRes.ok) {
          const queueData = (await queueRes.json()) as {
            alerts: RadarAlert[];
            snapshots: SourceSnapshot[];
          };
          setAlerts(queueData.alerts);
          setSnapshots(queueData.snapshots);
        }
        const data = (await res.json()) as {
          results: Array<{
            serviceName: string;
            snapshot: SourceSnapshot;
            draftCreatedId: string | null;
          }>;
        };
        const okCount = data.results.filter(
          (r) => r.snapshot.fetchStatus === "ok"
        ).length;
        const draftCount = data.results.filter((r) => r.draftCreatedId).length;
        setCheckSummary(
          `Checked ${data.results.length} source(s): ${okCount} fetched cleanly, ${draftCount} new draft(s) queued.`
        );
      }
    } finally {
      setChecking(false);
    }
  }

  async function updateReviewStatus(
    id: string,
    reviewStatus: "published" | "suppressed"
  ) {
    const res = await fetch(`/api/operator/alerts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewStatus }),
    });
    if (res.ok) {
      const data = (await res.json()) as { alert: RadarAlert };
      setAlerts((prev) => prev.map((a) => (a.id === id ? data.alert : a)));
    }
  }

  function startEdit(alert: RadarAlert) {
    setEditingId(alert.id);
    setEditTitle(alert.title);
    setEditEffective(alert.effectiveDate);
    setEditConfirmed(alert.confirmedImpact);
    setEditEstimated(alert.estimatedImpact);
    setEditNextStep(alert.nextSteps[0] ?? "");
  }

  async function saveEdit(id: string) {
    const res = await fetch(`/api/operator/alerts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        effectiveDate: editEffective,
        confirmedImpact: editConfirmed,
        estimatedImpact: editEstimated,
        nextSteps: editNextStep.trim() ? [editNextStep.trim()] : undefined,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { alert: RadarAlert };
      setAlerts((prev) => prev.map((a) => (a.id === id ? data.alert : a)));
      setEditingId(null);
    }
  }

  async function handleCreateDraft(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/operator/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          title,
          urgency,
          confidence,
          effectiveDate: effectiveDate || "Not specified by source",
          whatChanged: whatChangedText
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          confirmedImpact,
          estimatedImpact,
          nextSteps: nextStepText
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          sourceUrl,
          sourceExcerpt,
          isSample: false,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { alert: RadarAlert };
        setAlerts((prev) => [data.alert, ...prev]);
        setShowNewDraft(false);
        setTitle("");
        setWhatChangedText("");
        setConfirmedImpact("");
        setEstimatedImpact("");
        setNextStepText("");
        setSourceUrl("");
        setSourceExcerpt("");
      }
    } finally {
      setCreating(false);
    }
  }

  const drafts = alerts.filter((a) => a.reviewStatus === "draft");
  const published = alerts.filter((a) => a.reviewStatus === "published");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Operator Review Queue &amp; Monitor
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Human-in-the-loop verification pipeline: capture live official
            notices, verify facts vs. estimates, and publish only high-signal
            alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowNewDraft((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            New Concierge Draft
          </button>

          <button
            type="button"
            disabled={checking}
            onClick={() => runSourceCheck()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${checking ? "animate-spin" : ""}`}
            />
            {checking ? "Checking official sources..." : "Check All Sources Now"}
          </button>
        </div>
      </div>

      {checkSummary && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {checkSummary}
        </div>
      )}

      {/* Manual Draft Builder */}
      {showNewDraft && (
        <form
          onSubmit={handleCreateDraft}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">
            Capture Official Notice → Draft Alert
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Service
              </label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value as ServiceId)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {SERVICE_CATALOG.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Urgency
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="urgent">Urgent</option>
                <option value="action_needed">Action Needed</option>
                <option value="informational">Informational</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Confidence
              </label>
              <select
                value={confidence}
                onChange={(e) =>
                  setConfidence(e.target.value as ConfidenceLevel)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="confirmed">Confirmed by Source</option>
                <option value="estimated_impact">Estimated Store Impact</option>
                <option value="developing">Developing / Partial Info</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Plain-English alert title"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              placeholder="Effective date (or leave blank for 'Not specified by source')"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <textarea
            rows={2}
            required
            value={whatChangedText}
            onChange={(e) => setWhatChangedText(e.target.value)}
            placeholder="What changed? (one bullet per line — confirmed facts only)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <textarea
              rows={2}
              required
              value={confirmedImpact}
              onChange={(e) => setConfirmedImpact(e.target.value)}
              placeholder="Confirmed impact (based only on source + merchant selection)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              required
              value={estimatedImpact}
              onChange={(e) => setEstimatedImpact(e.target.value)}
              placeholder="Estimated impact (clearly framed as conditional/uncertain)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <textarea
            rows={2}
            required
            value={nextStepText}
            onChange={(e) => setNextStepText(e.target.value)}
            placeholder="Recommended next step(s) for Shopify merchant (one per line)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="url"
              required
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Official source URL (https://...)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={sourceExcerpt}
              onChange={(e) => setSourceExcerpt(e.target.value)}
              placeholder="Verbatim source excerpt for evidence box"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewDraft(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {creating ? "Saving draft..." : "Save to Review Queue"}
            </button>
          </div>
        </form>
      )}

      {/* Pending Drafts */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Pending Editorial Review ({drafts.length})
        </h2>

        {drafts.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            Queue is empty. Run a live source check or create a manual
            concierge draft.
          </div>
        ) : (
          <div className="space-y-4">
            {drafts.map((draft) => (
              <div
                key={draft.id}
                className="rounded-xl border border-amber-200 bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <ServiceBadge serviceId={draft.serviceId} />
                    <UrgencyBadge urgency={draft.urgency} />
                    <ConfidenceBadge confidence={draft.confidence} />
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      Draft
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    Effective: {draft.effectiveDate}
                  </span>
                </div>

                {editingId === draft.id ? (
                  <div className="space-y-3 rounded-lg bg-slate-50 p-4 border border-slate-200">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold"
                    />
                    <input
                      type="text"
                      value={editEffective}
                      onChange={(e) => setEditEffective(e.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={editConfirmed}
                      onChange={(e) => setEditConfirmed(e.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={editEstimated}
                      onChange={(e) => setEditEstimated(e.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={editNextStep}
                      onChange={(e) => setEditNextStep(e.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(draft.id)}
                        className="rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Save Edits
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded border border-slate-300 px-3 py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="font-semibold text-slate-900">
                      {draft.title}
                    </h3>
                    <p className="text-xs text-slate-600 font-mono bg-slate-50 p-2.5 rounded border border-slate-100">
                      Excerpt: {draft.sourceExcerpt}
                    </p>
                  </>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateReviewStatus(draft.id, "published")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve &amp; Publish to Matching Stores
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(draft)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Edit Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReviewStatus(draft.id, "suppressed")}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Suppress Noise
                    </button>
                  </div>

                  <a
                    href={draft.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-slate-600 hover:underline"
                  >
                    Verify Source <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Live Source Fetch Log */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          Recent Source Fetch Snapshots ({snapshots.length})
        </h2>
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Service</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Captured Title / Error</th>
                <th className="px-4 py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {snapshots.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-slate-500"
                  >
                    No live source fetches run yet. Click &ldquo;Check All
                    Sources Now&rdquo; to test real endpoint monitoring.
                  </td>
                </tr>
              ) : (
                snapshots.map((snap) => (
                  <tr key={snap.id}>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">
                      {snap.serviceId}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${
                          snap.fetchStatus === "ok"
                            ? "bg-emerald-50 text-emerald-700"
                            : snap.fetchStatus === "blocked"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {snap.fetchStatus}
                        {snap.httpStatus ? ` (${snap.httpStatus})` : ""}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700 max-w-md truncate">
                      {snap.extractedTitle || snap.errorMessage || "—"}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                      {new Date(snap.capturedAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Published Alerts & Merchant Source Requests */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            Published Alerts ({published.length})
          </h3>
          <div className="space-y-2 text-xs">
            {published.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2"
              >
                <span className="truncate font-medium text-slate-800">
                  {a.title}
                </span>
                <span className="text-slate-400 shrink-0">{a.serviceId}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            Merchant Source Requests ({initialRequests.length})
          </h3>
          {initialRequests.length === 0 ? (
            <p className="text-xs text-slate-500">
              No custom carrier/channel requests submitted yet.
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {initialRequests.map((r) => (
                <div
                  key={r.id}
                  className="border-b border-slate-100 pb-2 text-slate-700"
                >
                  <strong>{r.serviceName}</strong>
                  {r.notes ? ` — ${r.notes}` : ""}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
