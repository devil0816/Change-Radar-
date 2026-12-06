"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Search,
  ThumbsDown,
} from "lucide-react";
import {
  ConfidenceBadge,
  ServiceBadge,
  UrgencyBadge,
} from "@/components/Badges";
import { NOT_RELEVANT_LABELS, SERVICE_MAP } from "@/lib/catalog";
import type {
  AlertStatus,
  EnrichedMerchantAlert,
  MerchantProfile,
  NotRelevantReason,
  UrgencyLevel,
} from "@/lib/types";

type InboxTab = "actionable" | "needs_followup" | "all_active" | "resolved";

export function AlertInboxClient({
  initialAlerts,
  profile,
}: {
  initialAlerts: EnrichedMerchantAlert[];
  profile: MerchantProfile;
}) {
  const [alerts, setAlerts] = useState<EnrichedMerchantAlert[]>(initialAlerts);
  const [tab, setTab] = useState<InboxTab>("actionable");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [dismissTargetId, setDismissTargetId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function updateStatus(
    alertId: string,
    status: AlertStatus,
    notRelevantReason?: NotRelevantReason
  ) {
    setBusyId(alertId);
    try {
      const res = await fetch(`/api/alerts/${alertId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, notRelevantReason }),
      });
      if (res.ok) {
        const data = (await res.json()) as { alert: EnrichedMerchantAlert };
        setAlerts((prev) =>
          prev.map((item) => (item.id === alertId ? data.alert : item))
        );
        setDismissTargetId(null);
      }
    } finally {
      setBusyId(null);
    }
  }

  const counts = useMemo(() => {
    return {
      actionable: alerts.filter(
        (a) =>
          a.merchantStatus === "unread" ||
          a.merchantStatus === "needs_followup"
      ).length,
      needs_followup: alerts.filter(
        (a) => a.merchantStatus === "needs_followup"
      ).length,
      all_active: alerts.filter((a) => a.merchantStatus !== "not_relevant")
        .length,
      resolved: alerts.filter((a) => a.merchantStatus === "resolved").length,
    };
  }, [alerts]);

  const filtered = useMemo(() => {
    return alerts.filter((alert) => {
      if (tab === "actionable") {
        if (
          alert.merchantStatus !== "unread" &&
          alert.merchantStatus !== "needs_followup"
        )
          return false;
      } else if (tab === "needs_followup") {
        if (alert.merchantStatus !== "needs_followup") return false;
      } else if (tab === "all_active") {
        if (alert.merchantStatus === "not_relevant") return false;
      } else if (tab === "resolved") {
        if (alert.merchantStatus !== "resolved") return false;
      }

      if (serviceFilter !== "all" && alert.serviceId !== serviceFilter) {
        return false;
      }
      if (
        urgencyFilter !== "all" &&
        alert.urgency !== (urgencyFilter as UrgencyLevel)
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${alert.title} ${alert.whatChanged.join(" ")} ${
          alert.estimatedImpact
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [alerts, tab, serviceFilter, urgencyFilter, search]);

  const hasSample = filtered.some((a) => a.isSample);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Alert Inbox</h1>
          <p className="text-sm text-slate-600">
            Monitoring{" "}
            <span className="font-semibold text-slate-900">
              {profile.services.length} services
            </span>{" "}
            for your store profile.{" "}
            <Link
              href="/services"
              className="underline text-slate-700 hover:text-slate-900"
            >
              Adjust services
            </Link>
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          {profile.paused ? (
            <span className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-800">
              Notifications paused
            </span>
          ) : (
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-medium text-emerald-700">
              Digest: {profile.digestFrequency} ({profile.digestDay})
            </span>
          )}
        </div>
      </div>

      {hasSample && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Illustrative Demo Alerts:</strong> Entries tagged{" "}
            <code>[Sample]</code> demonstrate Change Radar&apos;s 3-question
            format and fact-vs-estimate framing. Use the{" "}
            <strong>Operator View</strong> to run live source checks or publish
            verified updates.
          </span>
        </div>
      )}

      {/* Tabs & Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["actionable", "Actionable", counts.actionable],
              ["needs_followup", "Needs Follow-up", counts.needs_followup],
              ["all_active", "All Active", counts.all_active],
              ["resolved", "Resolved", counts.resolved],
            ] as [InboxTab, string, number][]
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                tab === key
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs ${
                  tab === key
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alerts..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm bg-white"
          >
            <option value="all">All subscribed services</option>
            {profile.services.map((id) => (
              <option key={id} value={id}>
                {SERVICE_MAP[id]?.name ?? id}
              </option>
            ))}
          </select>

          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm bg-white"
          >
            <option value="all">All urgency levels</option>
            <option value="urgent">Urgent</option>
            <option value="action_needed">Action Needed</option>
            <option value="informational">Informational</option>
          </select>
        </div>
      </div>

      {/* Alert Cards or Calm Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 mb-3">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            All clear — nothing needs attention here
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Change Radar is watching {profile.services.length} selected services
            for your shipping profile. Quiet weeks mean zero filler alerts.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((alert) => {
            const borderAccent =
              alert.urgency === "urgent"
                ? "border-l-4 border-l-rose-500"
                : alert.urgency === "action_needed"
                ? "border-l-4 border-l-amber-500"
                : "border-l-4 border-l-slate-300";

            return (
              <div
                key={alert.id}
                className={`rounded-xl border border-slate-200 bg-white p-5 shadow-xs ${borderAccent}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <ServiceBadge serviceId={alert.serviceId} />
                    <UrgencyBadge urgency={alert.urgency} />
                    <ConfidenceBadge confidence={alert.confidence} />
                    {alert.merchantStatus === "needs_followup" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                        <Bookmark className="h-3 w-3" /> Follow-up
                      </span>
                    )}
                    {alert.merchantStatus === "resolved" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                        <CheckCircle2 className="h-3 w-3" /> Resolved
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-slate-500">
                    Effective: {alert.effectiveDate}
                  </span>
                </div>

                <Link
                  href={`/alerts/${alert.id}`}
                  className="mt-3 block text-lg font-semibold text-slate-900 hover:underline"
                >
                  {alert.title}
                </Link>

                <div className="mt-3 grid gap-3 md:grid-cols-3 text-sm">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      What changed
                    </div>
                    <p className="text-slate-700 line-clamp-3">
                      {alert.whatChanged[0]}
                    </p>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Why you may care
                    </div>
                    <p className="text-slate-700 line-clamp-3">
                      {alert.estimatedImpact}
                    </p>
                  </div>

                  <div className="rounded-lg bg-emerald-50/60 border border-emerald-100 p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 mb-1">
                      Suggested next step
                    </div>
                    <p className="text-slate-800 line-clamp-3">
                      {alert.nextSteps[0]}
                    </p>
                  </div>
                </div>

                {/* Actions & Evidence Footer */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {alert.merchantStatus !== "resolved" && (
                      <button
                        type="button"
                        disabled={busyId === alert.id}
                        onClick={() => updateStatus(alert.id, "resolved")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Resolved
                      </button>
                    )}

                    {alert.merchantStatus !== "needs_followup" &&
                      alert.merchantStatus !== "resolved" && (
                        <button
                          type="button"
                          disabled={busyId === alert.id}
                          onClick={() =>
                            updateStatus(alert.id, "needs_followup")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          Needs Follow-up
                        </button>
                      )}

                    {alert.merchantStatus !== "not_relevant" && (
                      <button
                        type="button"
                        onClick={() =>
                          setDismissTargetId(
                            dismissTargetId === alert.id ? null : alert.id
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                        Not Relevant
                      </button>
                    )}

                    {alert.merchantStatus === "resolved" && (
                      <button
                        type="button"
                        disabled={busyId === alert.id}
                        onClick={() => updateStatus(alert.id, "unread")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Reopen
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <a
                      href={alert.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                    <Link
                      href={`/alerts/${alert.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:underline"
                    >
                      Full details &amp; evidence{" "}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Inline Feedback Reason Picker */}
                {dismissTargetId === alert.id && (
                  <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                      Help us cut noise — why wasn&apos;t this relevant?
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(
                        Object.entries(NOT_RELEVANT_LABELS) as [
                          NotRelevantReason,
                          string
                        ][]
                      ).map(([reasonKey, reasonLabel]) => (
                        <button
                          key={reasonKey}
                          type="button"
                          disabled={busyId === alert.id}
                          onClick={() =>
                            updateStatus(alert.id, "not_relevant", reasonKey)
                          }
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {reasonLabel}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
