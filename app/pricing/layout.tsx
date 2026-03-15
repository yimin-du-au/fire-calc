import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — FirePath Premium",
  description:
    "Unlock advanced withdrawal strategies, historical backtesting, life events, CSV export, and saved scenarios with FirePath Premium.",
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
