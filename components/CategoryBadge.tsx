import { StyleSheet, View } from 'react-native';
import { categoryColor, resolveCategory, tileColors } from '@/constants/categories';
import { radius } from '@/constants/theme';
import { Icon, type IconName } from '@/components/icons';
import { useTheme } from '@/lib/theme';

/** A category's icon on its own colour. The name always stands beside it. */
export function CategoryBadge({ category, size = 44 }: { category: string; size?: number }) {
  const theme = useTheme();
  const { icon } = resolveCategory(category);
  return <Tile icon={icon} color={categoryColor(category, theme)} size={size} />;
}

/** An icon on a tile of one colour. */
export function Tile({ icon, color, size = 44 }: { icon: IconName; color: string; size?: number }) {
  const tile = tileColors(color, useTheme());
  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: tile.background }]}>
      <Icon name={icon} size={Math.round(size * 0.46)} color={tile.icon} soft />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.tile },
});
