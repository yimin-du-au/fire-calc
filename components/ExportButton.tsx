"use client";

import PremiumGate from "./PremiumGate";

interface ExportButtonProps {
  onExport: () => void;
}

export default function ExportButton({ onExport }: ExportButtonProps) {
  return (
    <PremiumGate
      fallback={
        <button
          disabled
          className="px-3 py-2 text-sm border border-border rounded-lg opacity-50 cursor-not-allowed"
          title="Premium feature"
        >
          Export Report
        </button>
      }
    >
      <button
        onClick={onExport}
        className="px-3 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors"
      >
        Export Report
      </button>
    </PremiumGate>
  );
}
