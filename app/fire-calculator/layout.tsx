import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FIRE Calculator — How Much Do You Need to Retire Early?",
  description:
    "Calculate your Financial Independence number, years to FIRE, and monthly savings needed. Free, private, no signup required.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
