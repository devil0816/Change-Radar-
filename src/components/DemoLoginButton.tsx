"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function DemoLoginButton({
  role = "merchant",
  label,
  className,
}: {
  role?: "merchant" | "operator";
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch("/api/auth/demo")
      .then((res) => res.json())
      .then((data: { enabled?: boolean }) => {
        if (mounted) setEnabled(Boolean(data.enabled));
      })
      .catch(() => {
        if (mounted) setEnabled(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (enabled !== true) {
    return null;
  }

  async function handleDemo() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        router.push(role === "operator" ? "/operator" : "/inbox");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDemo}
      disabled={loading}
      className={className}
    >
      {loading ? "Opening workspace..." : label}
    </button>
  );
}
