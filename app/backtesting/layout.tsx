import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Historical Backtesting — Test Your Plan Against Every Market Cycle",
  description:
    "Backtest your retirement plan against every historical starting year from 1928 to today. See which decades would have succeeded or failed using real S&P 500 returns.",
};

export default function BacktestingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
