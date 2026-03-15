import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FIRE Variants Calculator — Compare Lean, Fat, Barista FIRE Numbers",
  description:
    "Compare Lean FIRE, Regular FIRE, Fat FIRE, and Barista FIRE numbers side-by-side. See which FIRE variant you can reach first and plan your path to financial independence.",
};

export default function FireVariantsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
