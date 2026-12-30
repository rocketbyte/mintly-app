import { lazy, Suspense, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Loading, Sheet, Skeleton, Text } from '@/components/primitives';
import { CARD_COLORS, DEFAULT_CARD_COLOR } from '@/constants/card-colors';
import { radius, space } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import type { PrintedCard } from './CardVisual';
import { MiniCard } from './MiniCard';

const ColorPicker = lazy(() => import('./ColorPicker'));

/** The colour of the card in its form, and what changes it. */
export function ColorField({ card, onChange }: { card: PrintedCard; onChange: (color: string) => void }) {
  const { t } = useTranslation();
  const [isOpen, setOpen] = useState(false);
  const color = (card.color ?? DEFAULT_CARD_COLOR).toUpperCase();
  const ready = CARD_COLORS.find(({ value }) => value === color);
  return (
    <View style={styles.field}>
      <MiniCard card={card} />
      <View style={styles.text}>
        <Text size="label" weight="semibold" tone="dim">
          {t('cards.color.title')}
        </Text>
        <Text>{ready ? t(`cards.colors.${ready.key}`) : t('cards.color.own', { code: color })}</Text>
      </View>
      <Button kind="secondary" label={t('cards.color.choose')} onPress={() => setOpen(true)} />
      <Sheet
        visible={isOpen}
        onClose={() => setOpen(false)}
        title={t('cards.color.title')}
        footer={<Button label={t('cards.color.use')} onPress={() => setOpen(false)} style={styles.use} />}
      >
        <Suspense
          fallback={
            <Loading>
              <Skeleton height={164} width={260} round={radius.card} />
              <Skeleton height={200} />
              <Skeleton height={96} />
            </Loading>
          }
        >
          <ColorPicker card={{ ...card, color }} onChange={onChange} />
        </Suspense>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.md },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 100 },
  use: { flex: 1 },
});
