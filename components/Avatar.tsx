import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icons';
import { Text } from '@/components/primitives/Text';
import { radius } from '@/constants/theme';
import { useMe } from '@/hooks/use-me';
import { useTheme } from '@/lib/theme';

/** The first letters of up to two words of the person's name. */
export function useInitials(): string {
  const me = useMe().data;
  return (me?.displayName || me?.email || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

/** Who is signed in, as two letters. What is around it says what it does. */
export function Avatar({ size }: { size: number }) {
  const theme = useTheme();
  const name = useInitials();
  return (
    <View aria-hidden style={[styles.avatar, { width: size, height: size, backgroundColor: theme.ink }]}>
      {name ? (
        <Text allowFontScaling={false} weight="bold" style={{ color: theme.bg, fontSize: size * 0.36, lineHeight: size * 0.5 }}>
          {name}
        </Text>
      ) : (
        <Icon name="person" size={size * 0.45} color={theme.bg} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
