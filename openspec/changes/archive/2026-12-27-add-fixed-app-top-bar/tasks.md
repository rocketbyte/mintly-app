# Tasks — Fixed app top bar

## 1. New component
- [x] 1.1 Create `components/AppTopBar.tsx`: fixed bar inside top safe area
      (`SafeAreaView edges={['top']}`), not scrollable.
- [x] 1.2 Left cluster: Mintly wordmark (`✦` badge + "Mintly") + reuse
      `WalletSwitcher`.
- [x] 1.3 Right cluster: alerts bell (unread badge via
      `selectUnreadAlerts(useAlerts())`, taps to `/(tabs)/alerts`) + avatar that
      opens `HeaderMenu` (initials from `useMe`).
- [x] 1.4 Read-only second row: when `useWalletContext().isReadOnly`, show the
      professional `wallet.viewingReadOnly` notice pinned in the bar.

## 2. Mount + safe-area
- [x] 2.1 `app/(tabs)/_layout.tsx` `MobileLayout`: render `<AppTopBar/>` above
      `<Tabs>`; remove the standalone `<ReadOnlyBanner/>` on mobile.
- [x] 2.2 `transactions.tsx`, `alerts.tsx`, `chat.tsx`: `edges={['top']}` →
      `edges={[]}`.
- [x] 2.3 `budget.tsx`: `edges={['top','bottom']}` → `edges={['bottom']}`.

## 3. Dashboard header cleanup
- [x] 3.1 `MobileDashboard`: remove `WalletSwitcher`, the greeting, the avatar,
      and the `HeaderMenu` from the scrolling header — keep only the period
      picker.
- [x] 3.2 `MobileDashboard`: drop the top `SafeAreaView` (the bar owns the top
      inset) — both `withSafeArea` branches render a plain `View`.

## 4. Remove Plan back button
- [x] 4.1 `budget.tsx`: remove the "Back" `TouchableOpacity` (and the balancing
      spacer) from the nav bar; keep the "Plan" title.
- [x] 4.2 Leave `analysis/[id].tsx` back button intact (pushed route).

## 5. i18n
- [x] 5.1 Add `topBar` section (brand label + alerts a11y) to `en.ts` and `es.ts`.
- [x] 5.2 Reword `wallet.viewingReadOnly` professionally in both catalogs.
- [x] 5.3 Remove dead greeting keys from both catalogs.

## 6. Verify
- [x] 6.1 `npx tsc --noEmit` passes.
- [x] 6.2 `node openspec/../scripts/openspec-sync.mjs check` (or `openspec`
      validation) passes for this change.
