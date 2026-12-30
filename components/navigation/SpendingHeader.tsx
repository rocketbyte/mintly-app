import { useEffect, useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, usePathname, type Href } from 'expo-router';
import { IconButton, PageHeader, Text } from '@/components/primitives';
import { Marker, usePlaces } from '@/components/primitives/Choice';
import { radius, space } from '@/constants/theme';
import { useWalletContext } from '@/hooks/use-wallets';
import { useInsights, usePeriod } from '@/hooks/use-insights';
import { useTheme } from '@/lib/theme';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { useAppStore } from '@/store';

const TABS: { href: Href; path: string; label: TranslationKey }[] = [
  { href: '/analysis', path: '/analysis', label: 'spending.month' },
  { href: '/budget', path: '/budget', label: 'spending.budget' },
];

interface SpendingHeaderProps {
  /** Which of the two this page is. */
  tab: '/analysis' | '/budget';
  actions?: ReactNode;
}

/** The top of Spending, the same over its two tabs. Each tab is a page with an address of its own. */
export function SpendingHeader({ tab, actions }: SpendingHeaderProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const pathname = usePathname();
  const { places, measure } = usePlaces<string>();
  // Both pages stay, each with these tabs: the marker slides to the other while one page gives way to the other.
  const at = TABS.some(({ path }) => path === pathname) ? pathname : tab;
  const place = places[at];
  return (
    <View>
      <PageHeader title={t('nav.spending')} actions={actions} adds />
      <View role="navigation" aria-label={t('nav.spending')} style={[styles.tabs, { backgroundColor: theme.sel }]}>
        {place && <Marker place={place} />}
        {TABS.map(({ href, path, label }) => {
          const isOn = path === at;
          return (
            <Link key={path} href={href} asChild style={[styles.tab, isOn && !place && { backgroundColor: theme.raised }]}>
              <Pressable
                onLayout={measure(path)}
                aria-current={path === tab ? 'page' : undefined}
                onPress={(event) => {
                  if (path === tab) event.preventDefault();
                }}
              >
                <Text size="label" weight={isOn ? 'bold' : 'semibold'} tone={isOn ? 'onRaised' : 'dim'}>
                  {t(label)}
                </Text>
              </Pressable>
            </Link>
          );
        })}
      </View>
      <PlanMoved />
    </View>
  );
}

/**
 * Said once to who had a budget before Plan became a tab. Who opens Spending
 * without a budget never used Plan, so nothing has moved for them.
 */
function PlanMoved() {
  const theme = useTheme();
  const { t } = useTranslation();
  const { activeWallet } = useWalletContext();
  const isOwner = activeWallet?.role === 'owner';
  const state = useAppStore((s) => s.planMove);
  const isHydrated = useAppStore((s) => s.prefsHydrated);
  const setState = useAppStore((s) => s.setPlanMove);
  const pathname = usePathname();
  const isHere = TABS.some(({ path }) => path === pathname);
  const summary = useInsights(usePeriod('thisMonth')).data;
  // It would push down a page that is already open: then it waits for the next visit.
  const isKnownBefore = useRef(summary !== undefined);

  useEffect(() => {
    if (!isHere) isKnownBefore.current = summary !== undefined;
    else if (state === 'new' && isHydrated && isOwner && isKnownBefore.current) setState(summary?.budget?.total ? 'shown' : 'seen');
    if (state === 'shown' && !isHere) setState('seen');
  }, [state, isHydrated, isOwner, isHere, summary, setState]);

  if (state !== 'shown') return null;
  return (
    <View role="status" style={[styles.moved, { backgroundColor: theme.sel }]}>
      <Text size="label" style={styles.words}>
        {t('spending.planMoved')}
      </Text>
      <IconButton icon="close" tone="dim" label={t('common.close')} onPress={() => setState('seen')} />
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', marginHorizontal: space.lg, marginBottom: 14, padding: 4, borderRadius: radius.control },
  tab: { flex: 1, minWidth: 0, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  moved: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: space.lg,
    marginBottom: space.md,
    paddingLeft: space.lg,
    borderRadius: radius.control,
  },
  words: { flex: 1, paddingVertical: space.sm },
});
