"use client";

import { useSyncExternalStore } from "react";
import { isPremiumUnlocked } from "@/lib/premium";

interface PremiumGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export default function PremiumGate({ children, fallback }: PremiumGateProps) {
  const unlocked = useSyncExternalStore(
    subscribe,
    isPremiumUnlocked,
    () => false
  );

  if (unlocked) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  return (
    <div className="relative">
      <div className="blur-sm pointer-events-none select-none">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-background/90 border border-border rounded-xl px-6 py-4 text-center space-y-2 shadow-lg">
          <p className="text-sm font-semibold">Premium Feature</p>
          <p className="text-xs text-muted-foreground">
            Unlock advanced strategies, life events, and more.
          </p>
          <a
            href="/pricing"
            className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Learn More
          </a>
        </div>
      </div>
    </div>
  );
}
