import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monte Carlo Retirement Simulation — Stress-Test Your Plan",
  description:
    "Run 1,000+ randomized retirement scenarios using historical S&P 500 data. See your probability of success at different withdrawal rates.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
