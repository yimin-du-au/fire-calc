# Implementation Plan: FIRE Calculator & Personal Finance Tool

## Opportunity Summary

**Theme:** Personal Finance & FIRE Tools
**Weighted Score:** 7.85/10
**Why this one:** Highest combined score across buildability, monetization, and market size. Ships in days, not weeks. Massive reachable audience. Clean gap in the market.

## Product Concept

**Name ideas:** FirePath / BurnRate / IndependenceCalc / FIREsheet
**Tagline:** "The FIRE calculator that doesn't suck"
**Core promise:** Fast, private, no-signup financial independence calculator with real Monte Carlo simulations and international tax support.

## Competitive Landscape

| Competitor | Strengths | Weaknesses | Our Angle |
|-----------|-----------|------------|-----------|
| FIRECalc | Established, detailed | Dated UI, US-only | Modern UI, international |
| cFIREsim | Good Monte Carlo | Ugly, confusing | Clean UX, mobile-first |
| Empower/Personal Capital | Full platform | Requires account, sells data | No tracking, instant use |
| NerdWallet calculators | SEO traffic | Ad-heavy, generic, email-gated | Zero ads, zero gates |
| Projections Lab | Modern | $8/mo for basic features | Generous free tier |

## MVP Features (Week 1)

Ship this in 3-5 days:

1. **FIRE Number Calculator** — Input: current savings, annual spending, expected returns, withdrawal rate. Output: years to FIRE, target number, monthly savings needed.
2. **Monte Carlo Simulation** — Run 1,000+ randomized scenarios using historical market data. Show probability of success at different withdrawal rates.
3. **Coast FIRE Calculator** — "How much do I need now to stop saving and still retire at X?"
4. **Visual Timeline** — Interactive chart showing savings growth trajectory with confidence bands.
5. **No signup required** — Everything runs in the browser. Shareable URLs encode your scenario.

**NOT in MVP:** User accounts, saved scenarios, tax optimization, international tax rules, mobile app, API.

## Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | Next.js + Tailwind + Recharts | Fast to build with AI, great charts, SEO-friendly |
| Hosting | Vercel (free tier) | Zero cost, automatic deploys |
| Analytics | Plausible (free self-hosted) or none | Privacy-first, matches brand |
| Payments | Stripe | Add later for premium tier |
| Backend | None for MVP | All calculations client-side |

**Total MVP cost: $0**

## Go-to-Market Strategy

### Week 1-2: Build & Soft Launch
- Build MVP with Claude Code
- Deploy to Vercel
- Share in r/financialindependence, r/Fire, r/FIREUK (follow subreddit rules — provide value, don't spam)
- Post as "Show HN" on Hacker News

### Week 3-4: Feedback & Iterate
- Collect feedback from Reddit and HN comments
- Add top-requested features
- Start SEO content: "FIRE calculator," "how much do I need to retire," "coast FIRE calculator"

### Month 2: Monetize
- Add premium tier ($5-9/mo): saved scenarios, tax optimization, detailed PDF reports
- Apply to brokerage affiliate programs (Vanguard, Fidelity, Interactive Brokers)
- Add email capture (optional, never required) for a FIRE newsletter

### Month 3+: Scale
- International expansion (UK ISA/pension rules, Australian super, Canadian RRSP/TFSA)
- Embed calculator on FIRE blog partner sites
- Content marketing: "FIRE calculator for [country]" landing pages

## Revenue Model

| Stream | Expected | Timeline |
|--------|----------|----------|
| Premium subscriptions ($5-9/mo) | $500-2K/mo at 100-200 users | Month 2-3 |
| Brokerage affiliate referrals | $50-500/mo | Month 3+ |
| Sponsored content / partnerships | $200-1K/mo | Month 4+ |

**Break-even target:** $100/mo (covers domain + any API costs)
**12-month target:** $2-5K/mo

## Timeline & Budget

| Phase | Duration | Cost |
|-------|----------|------|
| MVP build | 3-5 days | $0 |
| Soft launch + feedback | 2 weeks | $12 (domain) |
| Premium tier + Stripe | 1 week | $0 |
| Affiliate setup | 1 week | $0 |
| First 3 months operating | 3 months | $12-36 (domain only) |

**Total investment to revenue: ~$12-48**

## Key Risks & Mitigations

| Risk | Likelihood | Mitigation |
|------|-----------|------------|
| Market too saturated | Medium | Differentiate on UX/privacy. Niche down (Coast FIRE, Barista FIRE, international FIRE). |
| Low conversion to paid | Medium | Keep free tier generous. Premium = advanced simulations + PDF export + saved scenarios. |
| Bigger player copies you | Low | Speed advantage. Ship fast, build community, own SEO keywords. |
| Users want full platform (not just calculator) | Medium | Stay focused on calculators. Don't try to become Personal Capital. |

## Success Metrics

- **Week 1:** MVP live, 100+ unique visitors from Reddit/HN
- **Month 1:** 1,000+ monthly users, 50+ return visitors
- **Month 2:** First paying customer
- **Month 3:** $500+ MRR, 5,000+ monthly users
- **Month 6:** $2K+ MRR, 15,000+ monthly users, 3+ SEO keywords ranking page 1

---

## Post-MVP Enhancement Roadmap

Validated against professional financial planning standards and competitor analysis (FIRECalc, cFIREsim, ProjectionLab, Engaging Data, FI Calc). All strategies, formulas, and parameters verified against published research.

### Phase 1: Sensitivity Analysis + Scenario Comparison (FREE) — COMPLETED

- **Sensitivity Analysis**: 2D grid sweeping return rate × withdrawal rate, showing years-to-FIRE. Collapsible section on FIRE calculator page. Generic `generateSensitivityMatrix()` reusable across calculators.
- **Scenario Comparison**: `/scenarios` page comparing up to 3 FIRE scenarios side-by-side with overlaid timeline chart. URL-encoded with prefixed keys.

### Phase 2: Withdrawal Strategies + Life Events

#### 2A. Withdrawal Strategy Engine

Six professionally-validated withdrawal strategies with correct parameters from financial planning literature:

| Strategy | Tier | Source | Parameters |
|----------|------|--------|------------|
| Fixed Percentage (4% Rule) | FREE | Bengen 1994 (updated to 4.5-4.7%) | Initial rate applied to starting balance, inflation-adjusted annually |
| Fixed Dollar | FREE | Standard planning | Fixed annual amount, no adjustment |
| Percentage of Portfolio | FREE | Standard planning | Withdraw X% of current balance each year (adapts to market) |
| Guyton-Klinger Guardrails | PREMIUM | Guyton & Klinger 2006 (Journal of Financial Planning) | Upper/lower triggers at ±20% of initial WR, adjust by 10%, skip inflation in negative-return years, no decreases in final 15 years |
| Variable Percentage Withdrawal (VPW) | PREMIUM | Bogleheads community | Increasing % table based on remaining years + allocation, capped at 10%, mathematically prevents depletion |
| Floor-and-Ceiling | PREMIUM | Retirement Researcher | Floor = 85% of initial real withdrawal, Ceiling = 120%, annual adjustment bounded |

Implementation: Polymorphic strategy interface with `calculate(portfolio, year, params)`. Monte Carlo engine refactored to accept strategy objects instead of flat `annualWithdrawal`.

#### 2B. Life Events (PREMIUM)

Standard life-cycle financial planning components validated against professional tools (ProjectionLab, Complete Retirement Planner, Boldin):

| Event Type | Details |
|-----------|---------|
| Social Security | Claiming age 62-70, FRA benefit varies by birth year (67 for 1960+), ~30% reduction at 62, ~24% increase at 70 vs FRA |
| Pension Income | Monthly amount starting at specified age, optional inflation adjustment |
| One-Time Expenses | Home purchase, medical, education — year-specific spending spikes |
| Inheritance/Windfall | Lump-sum future income at specified year |

Implementation: Separate `applyLifeEvents()` layer that adjusts net withdrawal per simulation year without modifying Monte Carlo core engine.

#### 2C. Premium Gating Infrastructure

- `PremiumGate` wrapper component (blurred preview + unlock CTA)
- `lib/premium.ts` with `checkAccess()` via localStorage (Stripe integration later)

### Phase 3: FIRE Variants, Backtesting, Export

#### 3A. FIRE Variants Page (FREE)

Community-validated definitions:

| Variant | Definition | Formula |
|---------|-----------|---------|
| Lean FIRE | Very low expenses ($25-40K/yr), extreme frugality | `leanSpending / wr` |
| Regular FIRE | Standard living expenses | `spending / wr` |
| Fat FIRE | Premium lifestyle ($100K+/yr) | `fatSpending / wr` |
| Barista FIRE | Part-time work covers spending gap | `(spending - partTimeIncome) / wr` |

#### 3B. Historical Backtesting (PREMIUM)

Same methodology as FIRECalc/cFIREsim: test plan against every historical starting year. Our dataset covers 1928-2024 (97 years of S&P 500 real returns). Sequential window testing with heatmap visualization.

Note: FIRECalc/cFIREsim use data back to 1871. Our 1928-2024 dataset still provides robust coverage for 30-year retirement windows.

#### 3C. PDF + CSV Export (PREMIUM)

Client-side generation using jspdf + html2canvas (lazy-loaded, no backend).

### Phase 4: Mobile Polish + Saved Scenarios

- Mobile tabbed interface (Inputs / Results / Chart)
- Hamburger nav on mobile
- localStorage scenario saving (limit 20, PREMIUM)
- Pricing page with free vs premium comparison

### Premium Pricing

- Monthly: $9/mo
- Annual: $89/yr (save 18%)
- Lifetime: $299 one-time (undercuts ProjectionLab's $799 lifetime)

### Key Differentiators vs Competitors

1. **vs FIRECalc/cFIREsim**: Modern UI, mobile-first, instant use — same analytical power with validated strategies
2. **vs ProjectionLab ($109/yr)**: 3x cheaper, generous free tier, privacy-first, no account needed
3. **vs Empower**: No signup, no data sharing, no tracking
4. **vs NerdWallet**: Zero ads, real Monte Carlo, validated withdrawal strategies, shareable URLs
