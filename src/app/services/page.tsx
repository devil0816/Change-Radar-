import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMerchantAlerts } from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import {
  getDb,
  rowToServiceRequest,
  rowToSnapshot,
} from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { PageSkeleton } from "@/components/PageSkeleton";
import { ServicesClient } from "@/components/ServicesClient";
import type { SourceSnapshot } from "@/lib/types";

async function ServicesContent() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const db = getDb();
  const alerts = getMerchantAlerts(session.user.id, session.profile);
  const unreadCount = alerts.filter((a) => a.merchantStatus === "unread").length;

  const alertCountsByService: Record<string, number> = {};
  for (const a of alerts) {
    alertCountsByService[a.serviceId] =
      (alertCountsByService[a.serviceId] ?? 0) + 1;
  }

  const snapshotRows = db
    .prepare(
      `SELECT * FROM source_snapshots
       ORDER BY captured_at DESC LIMIT 100`
    )
    .all() as Record<string, unknown>[];

  const latestSnapshots: Record<string, SourceSnapshot> = {};
  for (const row of snapshotRows) {
    const snap = rowToSnapshot(row);
    if (!latestSnapshots[snap.serviceId]) {
      latestSnapshots[snap.serviceId] = snap;
    }
  }

  const requests = (
    db
      .prepare(
        "SELECT * FROM service_requests WHERE user_id = ? ORDER BY created_at DESC"
      )
      .all(session.user.id) as Record<string, unknown>[]
  ).map(rowToServiceRequest);

  return (
    <AppShell user={session.user} unreadCount={unreadCount}>
      <ServicesClient
        initialProfile={session.profile}
        latestSnapshots={latestSnapshots}
        alertCountsByService={alertCountsByService}
        initialRequests={requests}
      />
    </AppShell>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<PageSkeleton title="Loading Monitored Services..." />}>
      <ServicesContent />
    </Suspense>
  );
}
