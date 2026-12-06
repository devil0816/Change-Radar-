import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import {
  getDb,
  rowToAlert,
  rowToServiceRequest,
  rowToSnapshot,
} from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { DemoLoginButton } from "@/components/DemoLoginButton";
import { OperatorClient } from "@/components/OperatorClient";
import { PageSkeleton } from "@/components/PageSkeleton";

async function OperatorContent() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  if (session.user.role !== "operator") {
    return (
      <AppShell user={session.user}>
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3">
          <h1 className="text-lg font-bold text-slate-900">
            Operator Access Required
          </h1>
          <p className="text-sm text-slate-600">
            You are currently signed in as a merchant store ({session.user.email}
            ). Switch to the internal operator account to inspect the review
            queue.
          </p>
          <DemoLoginButton
            role="operator"
            label="Switch to Operator Demo Account"
            className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          />
        </div>
      </AppShell>
    );
  }

  const db = getDb();
  const alerts = (
    db
      .prepare("SELECT * FROM alerts ORDER BY created_at DESC")
      .all() as Record<string, unknown>[]
  ).map(rowToAlert);

  const snapshots = (
    db
      .prepare(
        "SELECT * FROM source_snapshots ORDER BY captured_at DESC LIMIT 30"
      )
      .all() as Record<string, unknown>[]
  ).map(rowToSnapshot);

  const requests = (
    db
      .prepare(
        "SELECT * FROM service_requests ORDER BY created_at DESC LIMIT 20"
      )
      .all() as Record<string, unknown>[]
  ).map(rowToServiceRequest);

  return (
    <AppShell user={session.user}>
      <OperatorClient
        initialAlerts={alerts}
        initialSnapshots={snapshots}
        initialRequests={requests}
      />
    </AppShell>
  );
}

export default function OperatorPage() {
  return (
    <Suspense fallback={<PageSkeleton title="Loading Operator Queue..." />}>
      <OperatorContent />
    </Suspense>
  );
}
