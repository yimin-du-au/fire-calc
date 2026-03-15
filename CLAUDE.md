# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FIRE calculator web app — a clean, private, no-signup financial independence calculator with Monte Carlo simulations. Built with Next.js, deployed on Vercel.

## Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Hosting:** Vercel (free tier)
- **Payments:** Stripe (added in premium phase)
- **Analytics:** Plausible (self-hosted) or none

## Commands

```bash
npm run dev          # Start development server (localhost:3000)
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run tests (vitest)
```

## Architecture

All financial calculations run **client-side** — no backend for MVP. The app is a static site with interactive calculators.

```
app/
├── page.tsx                    # Landing page with calculator selector
├── fire-calculator/page.tsx    # Main FIRE number calculator
├── coast-fire/page.tsx         # Coast FIRE calculator
├── monte-carlo/page.tsx        # Monte Carlo simulation
└── layout.tsx                  # Shared layout

lib/
├── calculations.ts             # All financial math (pure functions, no side effects)
├── monte-carlo.ts              # Monte Carlo simulation engine
├── historical-returns.ts       # S&P 500 / global market historical data
└── url-state.ts                # Encode/decode calculator state in URL params

components/
├── Calculator.tsx              # Shared calculator input form
├── ResultsChart.tsx            # Recharts visualization
├── ConfidenceBand.tsx          # Monte Carlo probability display
└── ShareButton.tsx             # Copy shareable URL
```

## Design Principles

1. **No signup required.** Everything works without an account. Shareable URLs encode the full scenario.
2. **No tracking.** No cookies, no analytics pixels, no data collection. Privacy is a feature.
3. **Client-side only.** All math runs in the browser. No API calls for calculations.
4. **Mobile-first.** Most FIRE community members browse Reddit on mobile.
5. **Fast.** Target <1s load time. No unnecessary dependencies.

## Key Calculations

- **FIRE Number:** Annual spending / withdrawal rate (default 4%)
- **Years to FIRE:** log((FI number * r + annual savings) / (current savings * r + annual savings)) / log(1 + r)
- **Coast FIRE:** FI number / (1 + r)^years_until_retirement
- **Monte Carlo:** 1,000+ simulations using shuffled historical annual returns, track success rate at each withdrawal rate

## Content & SEO

Target keywords: "FIRE calculator", "financial independence calculator", "coast FIRE calculator", "retirement number calculator", "how much do I need to retire"

Each calculator page should have clear H1, meta description, and structured data for Google.
