import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMerchantAlerts } from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import { getDb, rowToOutbox } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { PageSkeleton } from "@/components/PageSkeleton";
import { SettingsClient } from "@/components/SettingsClient";

async function SettingsContent() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const alerts = getMerchantAlerts(session.user.id, session.profile);
  const unreadCount = alerts.filter((a) => a.merchantStatus === "unread").length;

  const outbox = (
    getDb()
      .prepare(
        "SELECT * FROM email_outbox WHERE user_id = ? ORDER BY created_at DESC LIMIT 10"
      )
      .all(session.user.id) as Record<string, unknown>[]
  ).map(rowToOutbox);

  return (
    <AppShell user={session.user} unreadCount={unreadCount}>
      <SettingsClient
        user={session.user}
        initialProfile={session.profile}
        initialOutbox={outbox}
      />
    </AppShell>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton title="Loading Preferences..." />}>
      <SettingsContent />
    </Suspense>
  );
}
