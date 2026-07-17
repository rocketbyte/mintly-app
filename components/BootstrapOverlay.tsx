import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text } from 'react-native';
import { useThemeColors } from '@/constants/theme';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { useAppStore } from '@/store';
import type { BootstrapPhase } from '@/hooks/use-bootstrap-status';

const FADE_MS = 250;

const PHASE_KEY: Record<Exclude<BootstrapPhase, 'ready'>, TranslationKey> = {
  preparing: 'bootstrap.preparing',
  'validating-session': 'bootstrap.validatingSession',
  'loading-wallet': 'bootstrap.loadingWallet',
  'loading-data': 'bootstrap.loadingData',
};

/**
 * Full-screen launch overlay. Sits on top of the (already-mounting) app and
 * hides its incremental loading until the required data has settled. When
 * `active` flips false it fades out once and unmounts, giving the soft reveal —
 * the screen behind is already fully populated, so nothing reflows.
 */
export function BootstrapOverlay({
  phase,
  active,
}: {
  phase: BootstrapPhase;
  active: boolean;
}) {
  const isDark = useAppStore((s) => s.isDark);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const opacity = useRef(new Animated.Value(1)).current;
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    if (active) return;
    Animated.timing(opacity, {
      toValue: 0,
      duration: FADE_MS,
      useNativeDriver: true,
    }).start(() => setMounted(false));
  }, [active, opacity]);

  if (!mounted) return null;

  const label = phase === 'ready' ? '' : t(PHASE_KEY[phase]);

  return (
    <Animated.View
      pointerEvents={active ? 'auto' : 'none'}
      style={[styles.fill, { backgroundColor: c.bg, opacity }]}
    >
      <ActivityIndicator size="large" color={c.accent} />
      {!!label && <Text style={[styles.label, { color: c.dim }]}>{label}</Text>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { marginTop: 12, fontSize: 12 },
});
