# modernize-mint-theme

## Why
The app shipped with a warm beige/brown palette (`#FAF7F2` paper background,
`#8B6F47` brown accent, earth-tone categories). It reads dated and doesn't match
the brand: the product is called **Mintly**, yet nothing in the UI is mint. A
financial app's visual language should communicate freshness, clarity, and
trust — and the current brown accent doubles as the "warning-ish" tone in several
places, muddying semantics (e.g., alerts `large`/`tip` types, AI cards, and
budget banners all lean on the same brown family).

Beyond the palette, ~25 files hard-code palette hexes inline
(`isDark ? 'rgba(245,241,232,0.06)' : '#F2EDE4'` and friends), violating the
existing theming requirement that "a screen never hard-codes a hex value" and
making any future re-skin a shotgun edit.

The information architecture itself is sound and HIG-compliant (5-item bottom
tab bar, settings as a modal from the top bar, onboarding as a full-screen
modal, safe-area handling, native dark mode) — so this change deliberately does
NOT reorganize pages or flows. It re-skins the token layer and widens it so the
skin lives in exactly one file.

## What changes
- `theming-and-layout`: MODIFIED — the brand palette becomes a soft, modern
  **mint/emerald** system: mint-tinted off-white background, white cards, deep
  pine ink, emerald `#0C8A62` accent (WCAG-checked against both light and dark
  surfaces), soft rose for negatives, calm amber for warnings, refreshed pastel
  category hues with matching tints.
- `theming-and-layout`: ADDED — the theme token surface MUST cover inset
  surfaces (`field`), progress tracks (`track`), soft accent surfaces
  (`accentTint`), and semantic `warn`/`info` colors, so screens compose tokens
  instead of inlining mode-conditional hexes.
- Category taxonomy presentation (`constants/categories.ts`) gets a hue-wheel
  re-mapping so all 15 categories are visually distinct and pastel-soft; keys
  and semantics are untouched (presentation only, per the taxonomy contract).
- Launch/splash background (`app.json`) aligns to the new background color.

## Impacted capabilities
- `theming-and-layout` (MODIFIED + ADDED)
- `dashboard` (ADDED — spending glance leads on mobile)

## Notes
- Colors are centralized in `constants/colors.ts` + `constants/theme.ts`; this
  change re-skins those and sweeps the inline hexes that bypassed them
  (dashboard, tabs, chat, budget, alerts, auth, onboarding, sheets, charts).
- Semantic mapping fixes ride along: alert type colors move to real semantic
  tokens (over → negative, low → warning) instead of brown variants; the
  spending-pace amber and analysis urgency colors come from the token file.
- Web surfaces (`.web.tsx`) get the full redesign too: accent primary CTAs
  (auth submit, "Add expense"), semantic KPI/amount colors, dark-aware category
  tiles, tokenized bars/fills — and the desktop daily-spend chart now plots the
  period's real transactions instead of the hardcoded `TREND` dummy series with
  fake date labels.

## Out of scope
- Navigation/IA changes (tab set, page hierarchy, flows) — already compliant.
- New components, typography scale changes, or icon set changes.
- Regenerating raster brand assets (app icon, splash image); only the splash
  background color is aligned.
