import { Suspense } from "react";
import { redirect } from "next/navigation";
import { computeRelevanceMetrics, getMerchantAlerts } from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { HistoryClient } from "@/components/HistoryClient";
import { PageSkeleton } from "@/components/PageSkeleton";

async function HistoryContent() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const alerts = getMerchantAlerts(session.user.id, session.profile);
  const metrics = computeRelevanceMetrics(alerts);

  return (
    <AppShell user={session.user} unreadCount={metrics.unread}>
      <HistoryClient alerts={alerts} metrics={metrics} />
    </AppShell>
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<PageSkeleton title="Loading History & Metrics..." />}>
      <HistoryContent />
    </Suspense>
  );
}
