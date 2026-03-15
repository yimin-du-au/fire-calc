"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { unlockPremium } from "@/lib/premium";

type Status = "loading" | "success" | "error" | "no-session";

function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<Status>(
    sessionId ? "loading" : "no-session"
  );

  const verify = useCallback(
    (sid: string) => {
      fetch(`/api/verify-session?session_id=${encodeURIComponent(sid)}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.verified) {
            unlockPremium({
              customerId: data.customerId,
              sessionId: sid,
            });
            window.dispatchEvent(new Event("storage"));
            setStatus("success");
          } else {
            setStatus("error");
          }
        })
        .catch(() => setStatus("error"));
    },
    []
  );

  useEffect(() => {
    if (sessionId) {
      verify(sessionId);
    }
  }, [sessionId, verify]);

  if (status === "loading") {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Verifying your payment...</p>
      </div>
    );
  }

  if (status === "error" || status === "no-session") {
    return (
      <div className="text-center py-20 space-y-4">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="text-muted-foreground">
          Your payment may still have succeeded. Please check your email for a
          receipt from Stripe.
        </p>
        <Link href="/pricing" className="text-primary hover:underline">
          Back to Pricing
        </Link>
      </div>
    );
  }

  return (
    <div className="text-center py-20 space-y-4">
      <h1 className="text-2xl font-bold">Welcome to FirePath Premium!</h1>
      <p className="text-muted-foreground">
        All premium features are now unlocked.
      </p>
      <Link
        href="/fire-calculator"
        className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
      >
        Start Exploring
      </Link>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="text-center py-20">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      }
    >
      <SuccessInner />
    </Suspense>
  );
}
