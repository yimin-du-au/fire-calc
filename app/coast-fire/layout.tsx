import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coast FIRE Calculator — When Can You Stop Saving?",
  description:
    "Calculate your Coast FIRE number — how much you need saved now to stop contributing and still retire on time. Free and private.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
