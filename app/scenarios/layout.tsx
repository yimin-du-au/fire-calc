import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare FIRE Scenarios Side-by-Side — FirePath",
  description:
    "Compare up to 3 retirement scenarios side-by-side. See how different savings rates, spending levels, and return assumptions affect your FIRE timeline.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
