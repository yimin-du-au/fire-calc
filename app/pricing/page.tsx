"use client";

import { useState, useSyncExternalStore } from "react";
import { isPremiumUnlocked, unlockPremium, lockPremium } from "@/lib/premium";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

const features = [
  { name: "FIRE Calculator", free: true, premium: true },
  { name: "Coast FIRE Calculator", free: true, premium: true },
  { name: "Monte Carlo Simulation", free: true, premium: true },
  { name: "FIRE Variants (Lean/Fat/Barista)", free: true, premium: true },
  { name: "Compare Scenarios", free: true, premium: true },
  { name: "Basic Withdrawal Strategies (3)", free: true, premium: true },
  { name: "Sensitivity Analysis", free: true, premium: true },
  { name: "Shareable URLs", free: true, premium: true },
  {
    name: "Advanced Strategies (Guyton-Klinger, VPW, Floor-Ceiling)",
    free: false,
    premium: true,
  },
  {
    name: "Life Events (Social Security, Pensions, etc.)",
    free: false,
    premium: true,
  },
  {
    name: "Historical Backtesting (1928-2024)",
    free: false,
    premium: true,
  },
  { name: "CSV Export", free: false, premium: true },
  { name: "Saved Scenarios", free: false, premium: true },
];

export default function PricingPage() {
  const premium = useSyncExternalStore(
    subscribe,
    isPremiumUnlocked,
    () => false
  );

  const [loading, setLoading] = useState(false);
  const [showRestore, setShowRestore] = useState(false);
  const [restoreEmail, setRestoreEmail] = useState("");
  const [restoreStatus, setRestoreStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.url) {
        window.location.assign(data.url);
      } else {
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!restoreEmail.trim()) return;
    setRestoreStatus("loading");
    try {
      const res = await fetch("/api/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: restoreEmail.trim() }),
      });
      const data = await res.json();
      if (data.verified) {
        unlockPremium({
          customerId: data.customerId,
        });
        window.dispatchEvent(new Event("storage"));
        setRestoreStatus("success");
      } else {
        setRestoreStatus("error");
      }
    } catch {
      setRestoreStatus("error");
    }
  };

  const handleLock = () => {
    lockPremium();
    window.dispatchEvent(new Event("storage"));
  };

  const handleDevUnlock = () => {
    unlockPremium();
    window.dispatchEvent(new Event("storage"));
  };

  return (
    <div className="space-y-12">
      <section className="text-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold">
          Unlock the Full FirePath Experience
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          The free tier covers everything you need to get started. Premium
          unlocks advanced strategies, historical backtesting, and more.
        </p>
      </section>

      {/* Pricing card */}
      <section className="max-w-sm mx-auto">
        <div className="rounded-xl border border-primary shadow-lg ring-1 ring-primary/20 p-8 text-center space-y-4">
          <p className="text-sm text-muted-foreground">Premium</p>
          <p className="text-4xl font-bold">
            $9
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              one-time
            </span>
          </p>
          <p className="text-sm text-muted-foreground">
            Pay once, unlock forever
          </p>
          <button
            onClick={premium ? undefined : handleCheckout}
            disabled={premium || loading}
            className="w-full py-3 rounded-lg text-sm font-medium transition-opacity
              bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {premium
              ? "Already Unlocked"
              : loading
                ? "Redirecting..."
                : "Get Premium"}
          </button>
        </div>
      </section>

      {/* Restore access */}
      {!premium && (
        <section className="text-center space-y-3">
          {!showRestore ? (
            <button
              onClick={() => setShowRestore(true)}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Already paid? Restore access
            </button>
          ) : (
            <div className="max-w-sm mx-auto space-y-3">
              <p className="text-sm text-muted-foreground">
                Enter the email you used at checkout:
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={restoreEmail}
                  onChange={(e) => setRestoreEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleRestore()}
                  placeholder="you@example.com"
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm
                    focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                />
                <button
                  onClick={handleRestore}
                  disabled={
                    !restoreEmail.trim() || restoreStatus === "loading"
                  }
                  className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg
                    font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {restoreStatus === "loading" ? "Checking..." : "Restore"}
                </button>
              </div>
              {restoreStatus === "success" && (
                <p className="text-sm text-green-600">
                  Premium restored successfully!
                </p>
              )}
              {restoreStatus === "error" && (
                <p className="text-sm text-red-500">
                  No purchase found for this email. Please check and try again.
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Feature comparison */}
      <section className="max-w-2xl mx-auto">
        <h2 className="text-xl font-semibold text-center mb-6">
          Free vs Premium
        </h2>
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="grid grid-cols-[1fr_80px_80px] text-sm font-medium bg-muted/50 px-4 py-3 border-b border-border">
            <span>Feature</span>
            <span className="text-center">Free</span>
            <span className="text-center">Premium</span>
          </div>
          {features.map((f, i) => (
            <div
              key={f.name}
              className={`grid grid-cols-[1fr_80px_80px] text-sm px-4 py-2.5 ${
                i < features.length - 1 ? "border-b border-border" : ""
              }`}
            >
              <span>{f.name}</span>
              <span className="text-center">
                {f.free ? (
                  <span className="text-green-600">&#10003;</span>
                ) : (
                  <span className="text-muted-foreground">&#x2014;</span>
                )}
              </span>
              <span className="text-center text-green-600">&#10003;</span>
            </div>
          ))}
        </div>
      </section>

      {/* Dev toggle — only in development */}
      {process.env.NODE_ENV === "development" && (
        <section className="text-center">
          <button
            onClick={premium ? handleLock : handleDevUnlock}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {premium ? "Lock Premium (dev)" : "Unlock Premium (dev)"}
          </button>
        </section>
      )}
    </div>
  );
}
