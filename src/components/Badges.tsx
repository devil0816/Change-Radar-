import type { ConfidenceLevel, ServiceId, UrgencyLevel } from "@/lib/types";
import { SERVICE_MAP } from "@/lib/catalog";

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  const styles: Record<UrgencyLevel, string> = {
    urgent: "bg-rose-50 text-rose-700 border-rose-200",
    action_needed: "bg-amber-50 text-amber-800 border-amber-200",
    informational: "bg-slate-100 text-slate-700 border-slate-200",
  };
  const labels: Record<UrgencyLevel, string> = {
    urgent: "Urgent",
    action_needed: "Action Needed",
    informational: "Informational",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[urgency]}`}
    >
      {labels[urgency]}
    </span>
  );
}

export function ConfidenceBadge({
  confidence,
}: {
  confidence: ConfidenceLevel;
}) {
  const styles: Record<ConfidenceLevel, string> = {
    confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
    estimated_impact: "bg-sky-50 text-sky-700 border-sky-200",
    developing: "bg-violet-50 text-violet-700 border-violet-200",
  };
  const labels: Record<ConfidenceLevel, string> = {
    confirmed: "Confirmed by Source",
    estimated_impact: "Estimated Store Impact",
    developing: "Developing / Partial Info",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[confidence]}`}
    >
      {labels[confidence]}
    </span>
  );
}

export function ServiceBadge({ serviceId }: { serviceId: ServiceId }) {
  const name = SERVICE_MAP[serviceId]?.name ?? serviceId;
  return (
    <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-xs font-medium text-white">
      {name}
    </span>
  );
}
