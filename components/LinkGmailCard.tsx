import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getAuthClient } from '@/lib/firebase';
import { startEmailConnect } from '@/services';
import { useGmailStatus } from '@/hooks/use-gmail-status';
import { useThemeColors } from '@/constants/theme';
import { useTranslation } from '@/lib/i18n';
import { type GmailAccountStatus } from '@/types';

const GOOGLE_PROVIDER_ID = 'google.com';

/**
 * Returns the Gmail address from the Firebase user's provider data when
 * they signed in with Google. Falls back to the top-level email when the
 * primary identity is google.com.
 */
function getGmailAddress(): string | null {
  const auth = (() => {
    try {
      return getAuthClient();
    } catch {
      return null;
    }
  })();
  const fb = auth?.currentUser;
  if (!fb) return null;
  const google = fb.providerData?.find((p) => p?.providerId === GOOGLE_PROVIDER_ID);
  return google?.email ?? (fb.providerId === GOOGLE_PROVIDER_ID ? fb.email : null);
}

/**
 * Banner shown on the dashboard when the signed-in user authenticated
 * via Google but hasn't yet linked their Gmail for transaction
 * extraction. Tapping the button starts the OAuth flow and refreshes
 * status when the user returns to the app.
 */
export function LinkGmailCard({ isDark }: { isDark: boolean }) {
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  // Backend link status is owned by the Query cache; the connect handoff is a
  // local action, so only its in-flight/error state lives in component state.
  const statusQuery = useGmailStatus();
  const gmail = getGmailAddress();
  const [actionState, setActionState] = useState<'idle' | 'connecting' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const refreshAfterFocus = useRef(false);

  // After the user opens the OAuth URL we hand control to the browser; when
  // they come back, refetch status so the banner disappears once the backend
  // has linked the account.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && refreshAfterFocus.current) {
        refreshAfterFocus.current = false;
        void statusQuery.refetch();
      }
    });
    return () => sub.remove();
  }, [statusQuery]);

  const onConnect = async () => {
    if (!gmail) return;
    setActionState('connecting');
    setErrorMessage(null);
    try {
      const { authUrl } = await startEmailConnect(gmail, 'gmail');
      refreshAfterFocus.current = true;
      if (Platform.OS === 'web') {
        window.open(authUrl, '_blank', 'noopener,noreferrer');
      } else {
        await Linking.openURL(authUrl);
      }
      setActionState('idle');
    } catch (error) {
      console.warn('[gmail] connect failed', error);
      setErrorMessage((error as Error).message);
      setActionState('error');
    }
  };

  const connecting = actionState === 'connecting';
  const errored = actionState === 'error' || statusQuery.isError;
  const linked = isLinked(statusQuery.data ?? null);
  const message =
    errorMessage ?? (statusQuery.isError ? (statusQuery.error as Error)?.message ?? null : null);

  // Hide when the user didn't sign in with Google, while the first status check
  // is still loading, or once the account is linked — unless we're mid-action or
  // showing an error the user can retry from.
  if (!gmail) return null;
  if (!errored && actionState === 'idle' && (statusQuery.isPending || linked)) return null;

  return (
    <View style={[styles.card, { backgroundColor: c.aiBg, borderColor: c.aiBorder }]}>
      <View style={styles.row}>
        <View style={[styles.iconBubble, { backgroundColor: c.accent }]}>
          <Text style={styles.iconText}>✉</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.title, { color: c.ink }]} numberOfLines={1}>
            {t('gmail.link', { email: gmail })}
          </Text>
          <Text style={[styles.body, { color: c.dim }]} numberOfLines={2}>
            {t('gmail.body')}
          </Text>
          {message ? (
            <Text style={[styles.error, { color: c.neg }]} numberOfLines={2}>
              {message}
            </Text>
          ) : null}
        </View>
      </View>
      <TouchableOpacity
        onPress={onConnect}
        disabled={connecting}
        style={[
          styles.cta,
          { backgroundColor: c.accent, opacity: connecting ? 0.7 : 1 },
        ]}
        activeOpacity={0.85}
      >
        {connecting ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.ctaText}>
            {errored ? t('gmail.tryAgain') : t('gmail.connect')}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

function isLinked(status: GmailAccountStatus | null): boolean {
  return !!status && status.isActive;
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 0.5,
    gap: 12,
  },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { color: '#FFF', fontSize: 16 },
  title: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2, marginBottom: 2 },
  body: { fontSize: 13, fontFamily: 'Inter', lineHeight: 18 },
  error: { fontSize: 12, fontFamily: 'Inter', marginTop: 6 },
  cta: {
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: '#FFF', fontFamily: 'InterSemiBold', fontSize: 14, letterSpacing: -0.1 },
});
