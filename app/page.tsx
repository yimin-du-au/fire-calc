import Link from "next/link";

const calculators = [
  {
    title: "FIRE Calculator",
    description:
      "Calculate your Financial Independence number and how long until you can retire early.",
    href: "/fire-calculator",
  },
  {
    title: "Coast FIRE",
    description:
      "Find out how much you need saved now to stop contributing and still retire on time.",
    href: "/coast-fire",
  },
  {
    title: "Monte Carlo Simulation",
    description:
      "Run 1,000+ randomized scenarios using real market history to stress-test your plan.",
    href: "/monte-carlo",
  },
  {
    title: "FIRE Variants",
    description:
      "Compare Lean, Regular, Fat, and Barista FIRE numbers side-by-side to see which you can reach first.",
    href: "/fire-variants",
  },
  {
    title: "Historical Backtesting",
    description:
      "Test your retirement plan against every historical market cycle from 1928 to today.",
    href: "/backtesting",
  },
  {
    title: "Compare Scenarios",
    description:
      "Compare up to 3 FIRE scenarios side-by-side to see how different assumptions change your timeline.",
    href: "/scenarios",
  },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="text-center space-y-4 py-12">
        <h1 className="text-4xl md:text-5xl font-bold">
          The FIRE calculator that doesn&apos;t suck
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Fast, private, no-signup financial independence calculators with real
          Monte Carlo simulations. Everything runs in your browser.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Link
            href="/fire-calculator"
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
          <Link
            href="/monte-carlo"
            className="px-6 py-3 border border-border rounded-lg font-medium hover:bg-muted transition-colors"
          >
            Run Simulation
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {calculators.map((calc) => (
          <Link
            key={calc.href}
            href={calc.href}
            className="block p-6 rounded-xl border border-border hover:border-primary/50 hover:bg-muted/50 transition-all"
          >
            <h2 className="text-xl font-semibold">{calc.title}</h2>
            <p className="text-sm text-muted-foreground mt-2">
              {calc.description}
            </p>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
        {[
          { title: "No Signup", text: "Use instantly. No account needed." },
          { title: "100% Private", text: "All math runs in your browser. Zero tracking." },
          { title: "Shareable", text: "Copy your URL to share any scenario." },
        ].map((feature) => (
          <div key={feature.title} className="space-y-2">
            <h3 className="font-semibold">{feature.title}</h3>
            <p className="text-sm text-muted-foreground">{feature.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
