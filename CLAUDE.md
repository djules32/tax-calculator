# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

- **Next.js 16 / React 19** — App Router, `src/` directory, all pages are Server Components by default
- **Tailwind CSS v4** — config-less, `@import "tailwindcss"` in `globals.css`, PostCSS via `@tailwindcss/postcss`
- **shadcn/ui (v4.3)** — components use `@base-ui/react` (NOT Radix UI). This is a breaking difference: `TooltipTrigger` has no `asChild` prop; `Select.onValueChange` receives `string | null`; `Checkbox.onCheckedChange` receives `boolean | "indeterminate"`. Add components with `npx shadcn@latest add <name>`.
- **TypeScript strict mode**

## Architecture

All business logic is isolated from the UI in three layers:

```
src/lib/constants.ts      — Tax rates & thresholds (single source of truth for 2026 values)
src/lib/tax-calculator.ts — Pure calculation functions + formatters (no React)
src/lib/types.ts          — Shared TypeScript types
src/hooks/useTaxCalculator.ts — All React state; memoizes result via useMemo
src/components/calculator/ — UI only; receives computed values via props
src/app/page.tsx           — Wires hook to components, "use client" at page level
```

The data flow is strictly one-directional: `useTaxCalculator` → `page.tsx` → child components. No child component holds its own tax state.

## Tax domain (France 2026)

Rates are in `src/lib/constants.ts`. Key rules encoded:

| Concept | Key detail |
|---|---|
| Cotisations sociales | 12.3% (vente) / 21.2% (services BIC) / 25.6% (libéral BNC) / 23.2% (CIPAV) |
| CFP | 0.10% commerce / 0.30% artisanat / 0.20% libéral |
| Versement libératoire IR | 1% / 1.7% / 2.2% — optional, mutually exclusive with barème IR |
| Abattement IR (barème) | 71% vente / 50% services / 34% libéral (min 305 €) |
| ACRE | −50% cotisations before July 2026, −40% from July 2026 |
| Franchise TVA | ≤ 85 000 € (vente) / ≤ 37 500 € (services) → no TVA collected, no deduction |
| Plafond micro-régime | 188 700 € (vente) / 77 700 € (services) |

TVA on purchases is only deductible when `revenue > TVA threshold`. Below threshold, auto-entrepreneurs are in "franchise en base de TVA" — the UI shows a warning and disables deduction.

## CSS / Theme

The shadcn theme is customised in `src/app/globals.css` (`:root` block) to use a blue OKLCH palette instead of the default monochromatic grey. Do not revert to the default grey palette. Primary color: `oklch(0.55 0.2 250)`.

When adding Tailwind utility colors (e.g. `bg-green-400`) alongside shadcn CSS-variable-based colors, they coexist without conflict — shadcn uses `var(--*)` tokens, Tailwind raw colors are separate.