import { StyleSheet, View } from 'react-native';
import { Logo } from '@/components/icons';
import { Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';

/** What Mintly is, beside the sign-in form where there is room for it. */
export function BrandPanel() {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View style={[styles.panel, { backgroundColor: theme.dark ? theme.card : theme.accentTint, borderRightColor: theme.hair }]}>
      <View style={styles.logo}>
        <Logo />
        <Text size="title" weight="bold">
          Mintly
        </Text>
      </View>
      <View style={styles.words}>
        <Text size="hero" weight="bold">
          {t('auth.brandTitle')}
        </Text>
        <Text tone="dim">{t('auth.brandBody')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, padding: space.xxl, borderRightWidth: StyleSheet.hairlineWidth },
  logo: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  words: { flex: 1, justifyContent: 'center', gap: space.lg, maxWidth: 460 },
});
