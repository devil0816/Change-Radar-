"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Search, ThumbsDown } from "lucide-react";
import { ServiceBadge, UrgencyBadge } from "@/components/Badges";
import { NOT_RELEVANT_LABELS } from "@/lib/catalog";
import type { EnrichedMerchantAlert } from "@/lib/types";

interface RelevanceMetrics {
  totalMatched: number;
  unread: number;
  followup: number;
  resolved: number;
  notRelevant: number;
  relevanceRatio: number | null;
  reasonCounts: Record<string, number>;
}

export function HistoryClient({
  alerts,
  metrics,
}: {
  alerts: EnrichedMerchantAlert[];
  metrics: RelevanceMetrics;
}) {
  const [filter, setFilter] = useState<"all" | "resolved" | "not_relevant">(
    "all"
  );
  const [query, setQuery] = useState("");

  const archived = useMemo(() => {
    return alerts.filter((a) => {
      if (filter === "resolved" && a.merchantStatus !== "resolved")
        return false;
      if (filter === "not_relevant" && a.merchantStatus !== "not_relevant")
        return false;
      if (
        filter === "all" &&
        a.merchantStatus !== "resolved" &&
        a.merchantStatus !== "not_relevant"
      )
        return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          a.title.toLowerCase().includes(q) ||
          a.sourceName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [alerts, filter, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Alert History &amp; Trust Metrics
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review past resolved items and track how well Change Radar is
          filtering noise for your store.
        </p>
      </div>

      {/* Outcome & Guardrail KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            Alert Relevance Ratio
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {metrics.relevanceRatio !== null
              ? `${metrics.relevanceRatio}%`
              : "—"}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Target guardrail: ≥ 80%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            Resolved Actions
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">
            {metrics.resolved}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Completed or acknowledged
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            Needs Follow-up
          </div>
          <div className="mt-1 text-2xl font-bold text-sky-700">
            {metrics.followup}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Pinned for review
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            Dismissed (Not Relevant)
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-700">
            {metrics.notRelevant}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Used to tighten rules
          </div>
        </div>
      </div>

      {Object.keys(metrics.reasonCounts).length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Dismissal Feedback Breakdown
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(metrics.reasonCounts).map(([reason, count]) => (
              <span
                key={reason}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
              >
                {NOT_RELEVANT_LABELS[reason] ?? reason}: <strong>{count}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-2">
          {(
            [
              ["all", "All Archived"],
              ["resolved", "Resolved"],
              ["not_relevant", "Not Relevant"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                filter === key
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search archive..."
            className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {archived.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No archived alerts match this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {archived.map((alert) => (
            <div
              key={alert.id}
              className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ServiceBadge serviceId={alert.serviceId} />
                  <UrgencyBadge urgency={alert.urgency} />
                  {alert.merchantStatus === "resolved" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
                      <ThumbsDown className="h-3.5 w-3.5" /> Not Relevant
                      {alert.notRelevantReason
                        ? ` (${NOT_RELEVANT_LABELS[alert.notRelevantReason]})`
                        : ""}
                    </span>
                  )}
                </div>
                <Link
                  href={`/alerts/${alert.id}`}
                  className="block font-semibold text-slate-900 hover:underline"
                >
                  {alert.title}
                </Link>
              </div>

              <div className="text-xs text-slate-500 shrink-0">
                Updated{" "}
                {alert.stateUpdatedAt
                  ? new Date(alert.stateUpdatedAt).toLocaleDateString()
                  : "—"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
