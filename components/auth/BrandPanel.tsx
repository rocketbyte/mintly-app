import { StyleSheet, View } from 'react-native';
import { Logo } from '@/components/icons';
import { Text } from '@/components/primitives';
import { APP_NAME } from '@/constants/brand';
import { radius, space } from '@/constants/theme';
import { MainTheme, useTheme } from '@/lib/theme';
import { useTranslation } from '@/lib/i18n';

/** What the app is, beside the sign-in form where there is room for it. */
export const BrandPanel = () => (
  <MainTheme>
    <Panel />
  </MainTheme>
);

function Panel() {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View {...({ dataSet: { surface: 'main' } } as object)} style={[styles.panel, { backgroundColor: theme.card }]}>
      <View style={styles.logo}>
        <Logo />
        <Text size="figure" weight="bold">
          {APP_NAME}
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
  panel: { flex: 1, margin: space.lg, padding: space.xxl, borderRadius: radius.sheet },
  logo: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  words: { flex: 1, justifyContent: 'center', gap: space.lg, maxWidth: 460 },
});
