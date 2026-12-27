# Tasks — modernize-mint-theme

## Implementation
- [x] Re-skin `constants/colors.ts`: mint/emerald brand palette, semantic tokens (pos/neg/warning/info), field/track/accentTint surface tokens, refreshed AI-card tints; drop the unused legacy `categories` map.
- [x] Widen `constants/theme.ts` (`useThemeColors`) with `field`, `track`, `accentTint`, `warn`, `info` tokens.
- [x] Re-map `constants/categories.ts` presentation colors/tints to the pastel hue-wheel set (keys, labels, icons unchanged).
- [x] Sweep inline palette hexes across `app/` and `components/` to the new palette: tab bar + badges, dashboard (pace amber, stacked bar, donut track), transactions search, chat composer/receipt, budget banners/tracks/switches, alerts type colors, analysis urgency colors, auth error/sso, onboarding step hues, sheets (Info/AddTransaction/ActionsMenu/WalletSwitcher/AppTopBar/PeriodPicker/FiltersBar), charts (Area fill, Donut track), primitives (Slider/Toggle), biometric overlay, settings warnings.
- [x] Make `DonutChart` track theme-aware (prop with token default) instead of a light-only hex.
- [x] Align `app.json` splash/adaptive-icon background to the new background.
- [x] Tokenize remaining inline mode-conditional colors: `field`/`track`/`accentTint` at all call sites (transactions search, chat composer/receipt, budget masked bars + slider, sheets, pickers, primitives), new `warnBg`/`negBg` tokens for budget banners, `Colors.glass`/`glassDark` for the translucent tab bar, onboarding step dots on `track`.
- [x] Brand the primary actions: auth submit, InfoSheet confirm, AddTransaction/comment/convert save buttons, chat user + listening bubbles move from ink-on-card to accent-with-white; fix missed dark-surface hexes (`#1E1E1E` TransactionItem, `#242424` Card primitive) onto `Colors.card*` tokens.
- [x] Match the shipped mock: dashboard leads with the "Spent this period" hero (balance card second); transaction amounts are semantic (rose −expense / green +income) in the mono face on the dashboard recent list, transactions screen, and `TransactionItem`; row meta shows category · time; `CategoryBadge` gains a `dark` prop (category color at low alpha) passed at all 9 call sites.
- [x] Web parity: accent CTAs on `index.web` ("Add expense") and `(auth)/index.web` submit; income KPI green / expense amounts rose on the desktop dashboard and `recent-transactions.web`; `CategoryBadge dark` on web rows; category bars and chart fill on `track`/`accentTint` tokens; brand-panel surfaces tokenized; desktop daily-spend chart computes real per-day expense totals from the period's transactions with real date labels (dummy `TREND` removed).
- [x] Pixel-match the mock's tab bar: custom `MintTabBar` (text-only labels, leading accent dot on the active tab, half-opacity ink inactive, glass surface, no top border, safe-area aware) replaces the icon tabs; unread-alerts count badge preserved on the Alerts label.

## Verification
- [x] `npx tsc --noEmit` passes.
- [x] `grep` for the retired palette hexes (`#8B6F47`, `#FAF7F2`, `#F3EDE2`, `#9A5C5C`, `#EEE8DF`, `#E5DDD0`, `rgba(139,111,71`, `rgba(245,241,232`) returns nothing under `app/`, `components/`, `constants/`.
- [ ] Manual (mobile): light and dark dashboards, transactions, chat, alerts, plan, settings, onboarding, auth render the mint palette with readable text; accent identical in both modes; warning states are amber, destructive states rose.
