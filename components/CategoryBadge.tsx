import React from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { resolveCategory } from '@/constants/categories';
import type { CategoryKey } from '@/constants/categories';

interface CategoryBadgeProps {
  /** Raw category (any casing / legacy / backend label); resolved to canonical. */
  category: CategoryKey | string;
  /** Tile side length in px. Emoji scales with it. */
  size?: number;
  /** Corner radius in px. */
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The canonical way to render a category's icon across the app: a tile tinted
 * with the category color holding the category emoji. The budget screen and
 * the transactions list both render through this component, backed by the
 * single `CATEGORIES` map, so the same category always looks identical.
 */
export function CategoryBadge({ category, size = 40, radius = 12, style }: CategoryBadgeProps) {
  const cat = resolveCategory(category);
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: radius, backgroundColor: cat.tint },
        style,
      ]}
    >
      <Text
        style={{ fontSize: Math.round(size * 0.46) }}
        allowFontScaling={false}
        accessibilityLabel={cat.label}
      >
        {cat.emoji}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
