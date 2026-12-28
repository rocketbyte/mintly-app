import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, View } from 'react-native';
import { Logo } from '@/components/icons';
import { Text } from '@/components/primitives';
import { motion, space } from '@/constants/theme';
import type { BootstrapPhase } from '@/hooks/use-bootstrap-status';
import { useTheme } from '@/lib/theme';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { useAppStore } from '@/store';

const PHASE_TEXT: Record<Exclude<BootstrapPhase, 'ready'>, TranslationKey> = {
  preparing: 'bootstrap.preparing',
  'validating-session': 'bootstrap.validatingSession',
  'loading-wallet': 'bootstrap.loadingWallet',
  'loading-data': 'bootstrap.loadingData',
};

/** The launch screen, over the pages that are starting behind it. It fades once they can be shown. */
export function BootstrapOverlay({ phase, active }: { phase: BootstrapPhase; active: boolean }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const isSlow = useAppStore((s) => s.isAuthSlow);
  const opacity = useRef(new Animated.Value(1)).current;
  const [isMounted, setMounted] = useState(true);

  useEffect(() => {
    if (active) return;
    Animated.timing(opacity, { toValue: 0, duration: motion.normal, useNativeDriver: true }).start(() => setMounted(false));
  }, [active, opacity]);

  if (!isMounted) return null;
  return (
    <Animated.View pointerEvents={active ? 'auto' : 'none'} style={[styles.fill, { backgroundColor: theme.bg, opacity }]}>
      {active && (
        <View role="status" style={styles.content}>
          <Logo size={56} />
          <ActivityIndicator size="large" color={theme.accent} />
          {phase !== 'ready' && <Text tone="dim">{t(PHASE_TEXT[phase])}</Text>}
          {isSlow && <Text style={styles.slow}>{t('bootstrap.slow')}</Text>}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  content: { alignItems: 'center', gap: space.lg },
  slow: { textAlign: 'center', maxWidth: 320 },
});
