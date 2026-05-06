import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { getMyGmailStatus, startEmailConnect } from '@/services';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { AuthStatus, type GmailAccountStatus } from '@/types';

const GOOGLE_PROVIDER_ID = 'google.com';

type LinkState = 'loading' | 'unlinked' | 'linked' | 'connecting' | 'error';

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
  const t = useThemeColors(isDark);
  const authStatus = useAppStore((s) => s.authStatus);
  const [linkState, setLinkState] = useState<LinkState>('loading');
  const [gmail, setGmail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const refreshAfterFocus = useRef(false);

  const refresh = useCallback(async () => {
    const email = getGmailAddress();
    setGmail(email);
    if (!email) {
      setLinkState('linked'); // hide — user didn't sign in with Google
      return;
    }
    try {
      const status = await getMyGmailStatus();
      setLinkState(isLinked(status) ? 'linked' : 'unlinked');
    } catch (error) {
      console.warn('[gmail] status check failed', error);
      setLinkState('error');
      setErrorMessage((error as Error).message);
    }
  }, []);

  // Initial check after auth completes.
  useEffect(() => {
    if (authStatus !== AuthStatus.Authenticated) return;
    refresh();
  }, [authStatus, refresh]);

  // After the user opens the OAuth URL we hand control to the browser; when
  // they come back, re-check status so the banner disappears once the
  // backend has linked the account.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && refreshAfterFocus.current) {
        refreshAfterFocus.current = false;
        refresh();
      }
    });
    return () => sub.remove();
  }, [refresh]);

  const onConnect = async () => {
    if (!gmail) return;
    setLinkState('connecting');
    setErrorMessage(null);
    try {
      const { authUrl } = await startEmailConnect(gmail, 'gmail');
      refreshAfterFocus.current = true;
      if (Platform.OS === 'web') {
        window.open(authUrl, '_blank', 'noopener,noreferrer');
      } else {
        await Linking.openURL(authUrl);
      }
    } catch (error) {
      console.warn('[gmail] connect failed', error);
      setErrorMessage((error as Error).message);
      setLinkState('error');
    }
  };

  if (linkState === 'loading' || linkState === 'linked' || !gmail) return null;

  return (
    <View style={[styles.card, { backgroundColor: t.aiBg, borderColor: t.aiBorder }]}>
      <View style={styles.row}>
        <View style={[styles.iconBubble, { backgroundColor: t.accent }]}>
          <Text style={styles.iconText}>✉</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.title, { color: t.ink }]} numberOfLines={1}>
            Link {gmail}
          </Text>
          <Text style={[styles.body, { color: t.dim }]} numberOfLines={2}>
            Watch your inbox for bank emails and turn them into transactions automatically.
          </Text>
          {errorMessage ? (
            <Text style={[styles.error, { color: t.neg }]} numberOfLines={2}>
              {errorMessage}
            </Text>
          ) : null}
        </View>
      </View>
      <TouchableOpacity
        onPress={onConnect}
        disabled={linkState === 'connecting'}
        style={[
          styles.cta,
          { backgroundColor: t.accent, opacity: linkState === 'connecting' ? 0.7 : 1 },
        ]}
        activeOpacity={0.85}
      >
        {linkState === 'connecting' ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.ctaText}>
            {linkState === 'error' ? 'Try again' : 'Connect Gmail'}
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
