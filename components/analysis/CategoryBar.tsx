import { Pressable, StyleSheet, View } from 'react-native';
import { CategoryBadge } from '@/components/CategoryBadge';
import { ProgressBar, Text } from '@/components/primitives';
import { CATEGORIES, resolveCategoryKey } from '@/constants/categories';
import { space } from '@/constants/theme';
import { useCategoryLabel } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

interface CategoryBarProps {
  category: string;
  amount: string;
  /** How long the bar is; null draws none. */
  percent: number | null;
  detail: string;
  /** Past its limit. */
  isOver?: boolean;
  onPress: () => void;
}

/** One category of a comparison: what it took, as a bar and in words. It opens its transactions. */
export function CategoryBar({ category, amount, percent, detail, isOver, onPress }: CategoryBarProps) {
  const theme = useTheme();
  const name = useCategoryLabel()(category);
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.field }]}
    >
      <CategoryBadge category={category} size={36} />
      <View style={styles.text}>
        <View style={styles.head}>
          <Text weight="medium" style={styles.name}>
            {name}
          </Text>
          <Text weight="semibold" figures tone={isOver ? 'neg' : 'ink'}>
            {amount}
          </Text>
        </View>
        {percent !== null && (
          <View aria-hidden>
            <ProgressBar
              percent={percent}
              label={name}
              color={isOver ? theme.negFill : CATEGORIES[resolveCategoryKey(category)].color}
              height={6}
            />
          </View>
        )}
        {detail !== '' && (
          <Text size="label" tone="dim">
            {detail}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm },
  text: { flex: 1, minWidth: 0, gap: space.xs },
  head: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.sm },
  name: { flexShrink: 1 },
});
