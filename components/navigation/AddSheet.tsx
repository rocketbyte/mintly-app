import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { CardFormSheet } from '@/components/cards/CardFormSheet';
import { MiniCard } from '@/components/cards/MiniCard';
import { Tile } from '@/components/CategoryBadge';
import { Icon, type IconName } from '@/components/icons';
import { IconButton, ListRow, Loading, Sheet, SkeletonRows } from '@/components/primitives';
import { categoryColor } from '@/constants/categories';
import { CARD_PADDING, space } from '@/constants/theme';
import { useCreditCards } from '@/hooks/use-credit-cards';
import { useCurrentBudget } from '@/hooks/useBudget';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { useAppStore } from '@/store';

interface Choice {
  icon: IconName;
  /** The category whose colour its tile has. */
  color: string;
  title: TranslationKey;
  detail: TranslationKey;
  /** Undefined while it is not known whether it can be used. */
  isOffered: boolean | undefined;
  go: () => void;
}

/** One question for everything that can be added. What cannot be used now is left out. */
export function AddSheet() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isOpen = useAppStore((s) => s.isAdding);
  const setOpen = useAppStore((s) => s.setAdding);
  const openTransaction = useAppStore((s) => s.openTransactionSheet);
  const pay = useAppStore((s) => s.setPayingCard);
  const cardsQuery = useCreditCards(isOpen);
  const budgetQuery = useCurrentBudget(isOpen);
  const cards = cardsQuery.data ?? [];
  const budget = budgetQuery.data;
  const [isChoosingCard, setChoosingCard] = useState(false);
  const [isAddingCard, setAddingCard] = useState(false);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setChoosingCard(false);
  }

  // They close once the other page is open: closing first would go back in the browser's history while the page opens.
  const pathname = usePathname();
  const shownOn = useRef(pathname);
  useEffect(() => {
    if (shownOn.current === pathname) return;
    shownOn.current = pathname;
    setOpen(false);
    setAddingCard(false);
  }, [pathname, setOpen]);
  const goTo = (path: '/budget' | '/cards', close: () => void) => {
    if (pathname === path) close();
    else router.navigate(path);
  };

  /** The next sheet opens as this one closes, and takes its place in the browser's history. */
  const leaveFor = (open: () => void) => () => {
    setOpen(false);
    open();
  };

  const choices: Choice[] = [
    {
      icon: 'receipt',
      color: 'food',
      title: 'add.expense',
      detail: 'add.expenseHelp',
      isOffered: true,
      go: leaveFor(() => openTransaction({ mode: 'add', kind: 'expense' })),
    },
    {
      icon: 'income',
      color: 'income',
      title: 'add.income',
      detail: 'add.incomeHelp',
      isOffered: true,
      go: leaveFor(() => openTransaction({ mode: 'add', kind: 'income' })),
    },
    {
      icon: 'card',
      color: 'transport',
      title: 'add.payment',
      detail: 'add.paymentHelp',
      isOffered: cardsQuery.isPending ? undefined : cards.length > 0,
      go: cards.length === 1 ? leaveFor(() => pay(cards[0].id)) : () => setChoosingCard(true),
    },
    {
      icon: 'card',
      color: 'subscriptions',
      title: 'add.card',
      detail: 'add.cardHelp',
      isOffered: true,
      go: leaveFor(() => setAddingCard(true)),
    },
    {
      icon: 'spending',
      color: 'housing',
      title: 'add.budget',
      detail: 'add.budgetHelp',
      isOffered: budgetQuery.isPending ? undefined : budgetQuery.isSuccess && !budget?.totalBudget,
      go: () => goTo('/budget', () => setOpen(false)),
    },
  ];

  return (
    <>
      <Sheet
        visible={isOpen}
        onClose={() => setOpen(false)}
        title={t(isChoosingCard ? 'transactions.cardPaid' : 'add.title')}
        start={isChoosingCard && <IconButton icon="back" label={t('common.back')} onPress={() => setChoosingCard(false)} />}
      >
        {/* The rows bring their own space at the sides. */}
        <View style={{ marginHorizontal: -CARD_PADDING }}>
          {isChoosingCard
            ? cards.map((card, index) => (
                <ListRow
                  key={card.id}
                  title={card.name}
                  detail={`•••• ${card.lastFour}`}
                  start={<MiniCard card={card} />}
                  divided={index > 0}
                  onPress={leaveFor(() => pay(card.id))}
                />
              ))
            : choices.map(({ icon, color, title, detail, isOffered, go }, index) =>
                isOffered === undefined ? (
                  <View key={title} style={{ paddingHorizontal: CARD_PADDING, paddingVertical: space.sm }}>
                    <Loading>
                      <SkeletonRows count={1} />
                    </Loading>
                  </View>
                ) : (
                  isOffered && (
                    <ListRow
                      key={title}
                      title={t(title)}
                      detail={t(detail)}
                      start={<Tile icon={icon} color={categoryColor(color, theme)} />}
                      end={<Icon name="next" size={18} tone="dim" />}
                      divided={index > 0}
                      onPress={go}
                    />
                  )
                ),
              )}
        </View>
      </Sheet>
      <CardFormSheet
        target={isAddingCard ? { mode: 'new' } : null}
        onClose={() => setAddingCard(false)}
        onSaved={() => goTo('/cards', () => setAddingCard(false))}
      />
    </>
  );
}
