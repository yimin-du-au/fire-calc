import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "FIRE Calculator — Financial Independence Calculator",
    template: "%s | FIRE Calculator",
  },
  description:
    "Free, private FIRE calculator with Monte Carlo simulations. No signup required. Calculate your financial independence number, Coast FIRE, and retirement timeline.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Nav />

        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>

        <footer className="border-t border-border mt-16">
          <div className="mx-auto max-w-5xl px-4 py-6 text-center text-sm text-muted-foreground space-y-1">
            <p>No data leaves your browser. No tracking. No cookies. 100% private.</p>
            <p>
              Feedback?{" "}
              <a
                href="mailto:eric_biz_supt@zohomail.com.au"
                className="text-primary hover:underline"
              >
                eric_biz_supt@zohomail.com.au
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
