import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Link, usePathname, type Href } from 'expo-router';
import { IconButton, PageHeader, Text } from '@/components/primitives';
import { radius, space } from '@/constants/theme';
import { useWalletContext } from '@/hooks/use-wallets';
import { useCurrentBudget } from '@/hooks/useBudget';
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
  return (
    <View>
      <PageHeader title={t('nav.spending')} actions={actions} adds />
      <View role="navigation" aria-label={t('nav.spending')} style={[styles.tabs, { borderBottomColor: theme.hair }]}>
        {TABS.map(({ href, path, label }) => {
          const isOn = path === tab;
          return (
            <Link key={path} href={href} asChild style={[styles.tab, { borderBottomColor: isOn ? theme.accentFill : 'transparent' }]}>
              <Pressable
                aria-current={isOn ? 'page' : undefined}
                onPress={(event) => {
                  if (isOn) event.preventDefault();
                }}
              >
                <Text weight={isOn ? 'semibold' : 'medium'} tone={isOn ? 'accent' : 'dim'}>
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
  const budget = useCurrentBudget(isHydrated && isOwner && state === 'new').data;

  useEffect(() => {
    if (state === 'new' && isHydrated && isOwner && isHere && budget !== undefined) setState(budget?.totalBudget ? 'shown' : 'seen');
    if (state === 'shown' && !isHere) setState('seen');
  }, [state, isHydrated, isOwner, isHere, budget, setState]);

  if (state !== 'shown') return null;
  return (
    <View role="status" style={[styles.moved, { backgroundColor: theme.mint }]}>
      <Text size="label" style={styles.words}>
        {t('spending.planMoved')}
      </Text>
      <IconButton icon="close" tone="dim" label={t('common.close')} onPress={() => setState('seen')} />
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: space.xl, marginHorizontal: space.lg, marginBottom: space.md, borderBottomWidth: 1 },
  tab: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, marginBottom: -1 },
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
