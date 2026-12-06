import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getMerchantAlerts } from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import { AlertInboxClient } from "@/components/AlertInboxClient";
import { AppShell } from "@/components/AppShell";
import { PageSkeleton } from "@/components/PageSkeleton";

async function InboxContent() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  if (!session.profile.onboardingCompleted) redirect("/onboarding");

  const alerts = getMerchantAlerts(session.user.id, session.profile);
  const unreadCount = alerts.filter((a) => a.merchantStatus === "unread").length;

  return (
    <AppShell user={session.user} unreadCount={unreadCount}>
      <AlertInboxClient initialAlerts={alerts} profile={session.profile} />
    </AppShell>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<PageSkeleton title="Loading Alert Inbox..." />}>
      <InboxContent />
    </Suspense>
  );
}
