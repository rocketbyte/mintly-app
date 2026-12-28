import { StyleSheet, View } from 'react-native';
import { resolveCategory } from '@/constants/categories';
import { radius } from '@/constants/theme';
import { Icon } from '@/components/icons';
import { useTheme } from '@/lib/theme';

/** A category's icon on its own colour. The name always stands beside it. */
export function CategoryBadge({ category, size = 40 }: { category: string; size?: number }) {
  const theme = useTheme();
  const { color, tint, icon } = resolveCategory(category);
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: theme.dark ? `${color}2E` : tint }]}>
      <Icon name={icon} size={Math.round(size / 2)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
});
