# Project Guide (`agent.md`)

## Overview
EV Battery Range & Charging Predictor — a Next.js App Router web app modeling realistic EV highway range depletion and non-linear DC fast-charging taper (with Indian EV presets, summer ambient heat, AC load, and highway charger gaps).

## Stack
- Framework: Next.js 16 (App Router, TypeScript, Tailwind CSS v4)
- Charts: `chart.js` + `react-chartjs-2`
- Icons: `lucide-react`
- Test framework: Vitest + React Testing Library + `jsdom`
- Test command: `npm test`
- Build command: `npm run build`
- Lint command: `npm run lint`

## Architecture
- `src/lib/evMath.ts` — Pure numerical engine:
  - `trapezoidalRule` & `simpsonsRule` (with trailing 3/8 rule for odd `n >= 3`) for energy draw integration (`∫ P(t) dt`) and charge time integration (`∫ 1 / (η · P_chg(s)) ds`)
  - `linearInterpolate` for simple DC fast-charging taper lookup between known speed points
  - `predictTrip` orchestrating physics model, thermal/AC penalties, integration comparison, and stop itinerary
  - `EV_MODELS` presets: Tata Nexon EV LR (45 kWh), MG ZS EV (50.3 kWh), Mahindra BE 6 (79 kWh), Hyundai Ioniq 5 (72.6 kWh)
- `src/components/EvCharts.tsx` — Client component rendering 3 Chart.js line charts (Power/SoC, Charging Taper Curve, Cumulative Charge Time)
- `src/components/EvPredictor.tsx` — Main interactive dashboard with parameter controls, KPI cards, status/range-gap banners, integration comparison table, and stop itinerary table
- `src/app/page.tsx` — Entry page rendering `EvPredictor`

## Conventions & Notes
- Tests live next to source files (`*.test.ts` / `*.test.tsx`).
- Keep numerical functions pure and framework-free inside `src/lib/`.
- Read `node_modules/next/dist/docs/` before making Next.js-specific API changes (per `AGENTS.md`).
