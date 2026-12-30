import { Pressable, StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { INSIDE, ProgressBar, Text } from '@/components/primitives';
import { pressStyle } from '@/components/primitives/press';
import { categoryColor } from '@/constants/categories';
import { CARD_PADDING, space } from '@/constants/theme';
import { useCategoryLabel } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

interface CategoryBarProps {
  category: string;
  amount: string;
  /** How long the bar is. */
  percent: number;
  detail: string;
  onPress: () => void;
}

/** One category of a comparison: what it took, as a bar and in words. It opens its transactions. */
export function CategoryBar({ category, amount, percent, detail, onPress }: CategoryBarProps) {
  const theme = useTheme();
  const name = useCategoryLabel()(category);
  return (
    <Pressable
      role="button"
      onPress={onPress}
      {...INSIDE}
      style={(state) => [styles.row, pressStyle(state, theme.field)]}
    >
      <CategoryBadge category={category} />
      <View style={styles.text}>
        <View style={styles.head}>
          <Text weight="semibold" style={styles.name}>
            {name}
          </Text>
          <Text weight="bold" figures>
            {amount}
          </Text>
        </View>
        <View aria-hidden>
          <ProgressBar percent={percent} label={name} color={categoryColor(category, theme)} height={6} />
        </View>
        <Text size="label" tone="dim">
          {detail}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md, paddingHorizontal: CARD_PADDING, paddingVertical: space.sm },
  text: { flex: 1, minWidth: 0, gap: space.xs },
  head: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.sm },
  name: { flexShrink: 1 },
});
