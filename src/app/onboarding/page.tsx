import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { OnboardingWizard } from "@/components/OnboardingWizard";
import { PageSkeleton } from "@/components/PageSkeleton";

async function OnboardingContent() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  return (
    <OnboardingWizard
      storeName={session.user.storeName}
      initialProfile={session.profile}
    />
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<PageSkeleton title="Loading store setup..." />}>
      <OnboardingContent />
    </Suspense>
  );
}
