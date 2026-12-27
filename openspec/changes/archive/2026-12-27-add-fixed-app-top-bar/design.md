# Design — Fixed app top bar

## Where the bar lives

The bar must be **fixed across every authenticated tab** and must not scroll
with content. The only place that satisfies "shared by all tabs and outside the
scroll views" is the tab navigator's layout. So the bar is rendered in
`app/(tabs)/_layout.tsx` **above** `<Tabs>`, inside the `MobileLayout` branch.

```
MobileLayout
└── <View flex:1 bg>
    ├── <AppTopBar/>        ← fixed, owns the top safe-area inset
    └── <Tabs/>             ← screens render below the bar
```

Web desktop keeps its existing left sidebar (which already hosts the wallet
switcher and a read-only banner); `AppTopBar` is a mobile-surface component and
is **not** added to `WebLayout`. Mobile web still uses `MobileLayout`, so it
gets the bar too.

## Safe-area ownership (the one cross-cutting consequence)

`react-native-safe-area-context`'s `SafeAreaView` applies the window inset
regardless of where the view sits in the tree. Today every tab screen wraps
itself in `SafeAreaView edges={['top']}`. Once `AppTopBar` consumes the top
inset, those screens would **double-pad**. Therefore each tab screen drops its
top edge:

- `MobileDashboard`: `SafeAreaView edges={['top']}` → plain `View`.
- `transactions`, `alerts`, `chat`: `edges={['top']}` → `edges={[]}`.
- `budget` (Plan): `edges={['top','bottom']}` → `edges={['bottom']}` (keep the
  bottom inset for the sign-out area above the home indicator).

The pushed, non-tab screens (`analysis/[id]`) are untouched — they are not under
the tab layout and keep their own safe-area handling and their back button.

## Bar layout

Single fixed row inside the top safe area:

```
[ ✦ Mintly ]  [ wallet-switcher pill ]            [ 🔔• ]  [ AV ]
```

- **Left:** compact brand mark (`✦` badge + "Mintly") then the existing
  `WalletSwitcher` pill (single-wallet users see the static "My Wallet" label;
  multi-wallet users get the tappable picker — unchanged behavior).
- **Right:** alerts bell that `router.push('/(tabs)/alerts')` with the same
  unread badge the tab already shows (`selectUnreadAlerts(useAlerts())`), then
  the avatar that opens the existing `HeaderMenu` (theme toggle / budget /
  sign-out). The avatar/menu move verbatim from `MobileDashboard`.

When the active wallet is read-only, a slim second row appears **inside the same
fixed bar** with a professional notice (`wallet.viewingReadOnly`), so the
identity and the read-only state are visually unified and both stay pinned.

## Reuse, not reinvention

- `WalletSwitcher` (pill + picker sheet) is reused as-is.
- `HeaderMenu` (account menu modal) is reused as-is; only its mount point moves
  from the dashboard header to the bar.
- The read-only copy reuses the existing `wallet.viewingReadOnly` key (reworded
  slightly to read professionally); `ReadOnlyBanner` stays for the web sidebar.

## i18n

- Add a small `topBar` section: brand label + alerts a11y label.
- Reword `wallet.viewingReadOnly` to a professional phrasing.
- Remove the now-dead greeting keys (`greetingMorning/Afternoon/Evening`,
  `greetingNamed`) from both catalogs. `dashboard.openAccountMenu` is kept (the
  avatar that uses it just moved).
