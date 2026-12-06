import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { getMerchantAlertById, getMerchantAlerts } from "@/lib/alerts";
import { getCurrentSession } from "@/lib/auth";
import { AlertDetailClient } from "@/components/AlertDetailClient";
import { AppShell } from "@/components/AppShell";
import { PageSkeleton } from "@/components/PageSkeleton";

async function AlertDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const alert = getMerchantAlertById(session.user.id, session.profile, id);
  if (!alert) notFound();

  const allAlerts = getMerchantAlerts(session.user.id, session.profile);
  const unreadCount = allAlerts.filter(
    (a) => a.merchantStatus === "unread"
  ).length;

  return (
    <AppShell user={session.user} unreadCount={unreadCount}>
      <AlertDetailClient initialAlert={alert} />
    </AppShell>
  );
}

export default function AlertDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton title="Loading alert evidence..." />}>
      <AlertDetailContent params={props.params} />
    </Suspense>
  );
}
