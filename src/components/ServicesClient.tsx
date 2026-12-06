"use client";

import { useState } from "react";
import { Check, ExternalLink, Plus } from "lucide-react";
import { SERVICE_CATALOG } from "@/lib/catalog";
import type {
  MerchantProfile,
  ServiceId,
  ServiceRequestRecord,
  SourceSnapshot,
} from "@/lib/types";

export function ServicesClient({
  initialProfile,
  latestSnapshots,
  alertCountsByService,
  initialRequests,
}: {
  initialProfile: MerchantProfile;
  latestSnapshots: Record<string, SourceSnapshot>;
  alertCountsByService: Record<string, number>;
  initialRequests: ServiceRequestRecord[];
}) {
  const [services, setServices] = useState<ServiceId[]>(initialProfile.services);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [reqName, setReqName] = useState("");
  const [reqNotes, setReqNotes] = useState("");
  const [requests, setRequests] =
    useState<ServiceRequestRecord[]>(initialRequests);
  const [submittingReq, setSubmittingReq] = useState(false);

  async function toggleService(id: ServiceId) {
    const next = services.includes(id)
      ? services.filter((s) => s !== id)
      : [...services, id];

    if (next.length === 0) {
      setMessage("Keep at least one service active so Change Radar has something to watch.");
      return;
    }

    setSavingId(id);
    setMessage(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ services: next }),
      });
      if (res.ok) {
        setServices(next);
      }
    } finally {
      setSavingId(null);
    }
  }

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reqName.trim()) return;
    setSubmittingReq(true);
    try {
      const res = await fetch("/api/services/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceName: reqName, notes: reqNotes }),
      });
      if (res.ok) {
        const data = (await res.json()) as { request: ServiceRequestRecord };
        setRequests((prev) => [data.request, ...prev]);
        setReqName("");
        setReqNotes("");
      }
    } finally {
      setSubmittingReq(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Monitored Services &amp; Sources
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose exactly which carriers, platforms, and payment providers Change
          Radar tracks for your store.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
          {message}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {SERVICE_CATALOG.map((item) => {
          const active = services.includes(item.id);
          const snap = latestSnapshots[item.id];
          const count = alertCountsByService[item.id] ?? 0;

          return (
            <div
              key={item.id}
              className={`rounded-xl border p-5 transition ${
                active
                  ? "border-slate-900 bg-white shadow-xs"
                  : "border-slate-200 bg-slate-50/60"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {item.name}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] uppercase tracking-wider text-slate-600">
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {item.shortDescription}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingId === item.id}
                  onClick={() => toggleService(item.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-emerald-700 text-white hover:bg-emerald-800"
                      : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {active ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Watching
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> Add
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <div>
                  {snap ? (
                    <span>
                      Last live check:{" "}
                      {new Date(snap.capturedAt).toLocaleDateString()} (
                      {snap.fetchStatus})
                    </span>
                  ) : (
                    <span>No live fetch recorded yet (curated catalog)</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span>{count} matched alert{count === 1 ? "" : "s"}</span>
                  <a
                    href={item.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-700 hover:underline"
                  >
                    Official page <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Request a missing carrier or service */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Need another carrier, 3PL, or marketplace?
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Tell us what your store depends on (e.g., Canada Post, Pirate Ship,
          Faire). We prioritize new sources strictly by merchant demand.
        </p>

        <form
          onSubmit={handleRequestSubmit}
          className="mt-4 grid gap-3 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            value={reqName}
            onChange={(e) => setReqName(e.target.value)}
            placeholder="Service name (e.g. Canada Post)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={reqNotes}
            onChange={(e) => setReqNotes(e.target.value)}
            placeholder="Optional: what changes hurt you most?"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={submittingReq}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {submittingReq ? "Submitting..." : "Request source"}
          </button>
        </form>

        {requests.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="text-xs font-semibold text-slate-500 mb-1.5">
              Your requested sources
            </div>
            <div className="flex flex-wrap gap-2">
              {requests.map((r) => (
                <span
                  key={r.id}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
                >
                  {r.serviceName}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
