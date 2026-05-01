import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Dimensions,
  Modal,
  Alert as RNAlert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useThemeColors } from '../../constants/theme';
import { useAppStore } from '../../store';

function friendlyAuthError(err: any): string {
  const code: string = err?.code ?? '';
  switch (code) {
    case 'auth/invalid-email': return 'That email address looks invalid.';
    case 'auth/missing-password': return 'Please enter a password.';
    case 'auth/weak-password': return 'Password must be at least 6 characters.';
    case 'auth/email-already-in-use': return 'An account with this email already exists.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'Email or password is incorrect.';
    case 'auth/too-many-requests': return 'Too many attempts. Try again in a few minutes.';
    case 'auth/network-request-failed': return 'Network error. Check your connection.';
    default: return err?.message ?? 'Something went wrong. Please try again.';
  }
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// ── SVG Glyphs ──────────────────────────────────────────────
const PasskeyIcon = ({ color = '#fff', size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="7" cy="12" r="4" />
    <Path d="M11 12h9M17 12v3M14 12v2" />
  </Svg>
);

const FaceIDIcon = ({ color = '#fff', size = 32 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 9V5h4M28 9V5h-4M4 23v4h4M28 23v4h-4" />
    <Path d="M12 13v2M20 13v2M16 12v5l-1.5 1M12 21c1.5 1 2.5 1.5 4 1.5S18.5 22 20 21" />
  </Svg>
);

const SparkleIcon = ({ color = '#fff', size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round">
    <Path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3" />
  </Svg>
);

const CheckIcon = ({ color = '#fff', size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 6L9 17l-5-5" />
  </Svg>
);

const MailIcon = ({ color = '#8A8275', size = 16 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <Path d="M22 6l-10 7L2 6" />
  </Svg>
);

const WalletIcon = ({ color = '#8A8275', size = 14 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
    <Path d="M16 3l-4 4-4-4" />
    <Circle cx="17" cy="14" r="1" fill={color} />
  </Svg>
);

// ── Brand-specific SSO icons ────────────────────────────────
const AppleIcon = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#fff" d="M17.5 12.6c0-2.7 2.2-4 2.3-4-1.3-1.8-3.2-2.1-3.9-2.1-1.7-.2-3.2 1-4.1 1-.9 0-2.2-1-3.6-.9-1.8 0-3.6 1.1-4.5 2.7-2 3.3-.5 8.3 1.4 11 .9 1.3 2 2.8 3.5 2.7 1.4-.1 1.9-.9 3.6-.9 1.6 0 2.2.9 3.6.9 1.5 0 2.5-1.3 3.4-2.7 1-1.5 1.5-3 1.5-3.1 0 0-3-1.1-3-4.6zm-2.6-8.5c.8-.9 1.3-2.2 1.1-3.5-1.1 0-2.5.7-3.3 1.6-.7.8-1.3 2.1-1.2 3.4 1.3.1 2.6-.6 3.4-1.5z" />
  </Svg>
);

const GoogleIcon = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.6c-.2 1.3-1 2.4-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.5z" />
    <Path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.6c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.7-5.6-4.1H3v2.6C4.7 19.8 8.1 22 12 22z" />
    <Path fill="#FBBC05" d="M6.4 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.4-2.6z" />
    <Path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3.1 14.7 2 12 2 8.1 2 4.7 4.2 3 7.6l3.4 2.6C7.2 7.8 9.4 6.1 12 6.1z" />
  </Svg>
);

const MicrosoftIcon = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x="2" y="2" width="9" height="9" fill="#F25022" />
    <Rect x="13" y="2" width="9" height="9" fill="#7FBA00" />
    <Rect x="2" y="13" width="9" height="9" fill="#00A4EF" />
    <Rect x="13" y="13" width="9" height="9" fill="#FFB900" />
  </Svg>
);

// ── Face ID / Success overlay modal ─────────────────────────
const BiometricOverlay = ({ step, dark, onDone }: { step: 'verifying' | 'success' | null; dark: boolean; onDone: () => void }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (step === 'verifying') {
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    } else if (step === 'success') {
      Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }).start();
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    } else {
      fadeAnim.setValue(0);
    }
  }, [step]);

  if (!step) return null;

  const card = dark ? '#1A1A1A' : '#FFF';
  const ink = dark ? '#F5F1E8' : '#1A1A1A';
  const dim = dark ? '#8C8577' : '#8A8275';

  return (
    <Modal transparent animationType="fade" visible={!!step} onRequestClose={onDone}>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <View style={[styles.overlayCard, { backgroundColor: card }]}>
          {step === 'verifying' ? (
            <>
              <Animated.View style={[
                styles.faceIdRing,
                { borderColor: '#8B6F47', transform: [{ scale: pulseAnim }] },
              ]}>
                <FaceIDIcon color="#8B6F47" size={34} />
              </Animated.View>
              <Text style={[styles.overlayTitle, { color: ink }]}>Authenticating…</Text>
              <Text style={[styles.overlaySub, { color: dim }]}>Look at your device to continue.</Text>
            </>
          ) : (
            <>
              <View style={styles.successCircle}>
                <CheckIcon color="#fff" size={28} />
              </View>
              <Text style={[styles.overlayTitle, { color: ink }]}>Signed in</Text>
            </>
          )}
        </View>
      </Animated.View>
    </Modal>
  );
};

// ── MOBILE AUTH ──────────────────────────────────────────────
function MobileAuth() {
  const { isDark, signIn, signUp } = useAppStore();
  const t = useThemeColors(isDark);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState<'verifying' | 'success' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setStep('verifying');
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password, fullName.trim() || undefined);
      }
      setStep('success');
      // The root layout's auth gate will redirect to /(tabs) once the auth state flips.
      setTimeout(() => setStep(null), 800);
    } catch (e: any) {
      setStep(null);
      setError(friendlyAuthError(e));
    }
  };

  const onSSO = (provider: string) => {
    RNAlert.alert(
      'Coming soon',
      `Sign in with ${provider[0].toUpperCase() + provider.slice(1)} is not yet enabled.`
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.mobileContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Logo */}
          <View style={styles.logoRow}>
            <View style={[styles.logoIcon, { backgroundColor: t.accent }]}>
              <SparkleIcon color="#fff" size={18} />
            </View>
            <Text style={[styles.logoText, { color: t.ink }]}>Mintly</Text>
          </View>

          {/* Headline */}
          <View style={styles.headlineBlock}>
            <Text style={[styles.headline, { color: t.ink }]}>
              {mode === 'signin' ? 'Welcome back.' : 'Open your wallet.'}
            </Text>
            <Text style={[styles.headlineSub, { color: t.dim }]}>
              {mode === 'signin'
                ? 'Sign in with a passkey or your identity provider. No passwords — ever.'
                : 'Create an account in seconds. Your receipts stay private until you approve them.'}
            </Text>
          </View>

          {/* Full name (sign-up only) */}
          {mode === 'signup' && (
            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: t.dim }]}>NAME</Text>
              <View style={[styles.fieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
                <TextInput
                  style={[styles.fieldInput, { color: t.ink }]}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  placeholder="Your name"
                  placeholderTextColor={t.dim}
                />
              </View>
            </View>
          )}

          {/* Email field */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: t.dim }]}>EMAIL</Text>
            <View style={[styles.fieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
              <MailIcon color={t.dim} size={16} />
              <TextInput
                style={[styles.fieldInput, { color: t.ink }]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="you@example.com"
                placeholderTextColor={t.dim}
              />
            </View>
          </View>

          {/* Password field */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: t.dim }]}>PASSWORD</Text>
            <View style={[styles.fieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
              <TextInput
                style={[styles.fieldInput, { color: t.ink }]}
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                secureTextEntry
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                placeholderTextColor={t.dim}
                onSubmitEditing={onSubmit}
              />
            </View>
          </View>

          {/* Inline error */}
          {error && (
            <Text style={[styles.errorText, { color: '#9A5C5C' }]}>{error}</Text>
          )}

          {/* Submit CTA */}
          <View style={styles.fieldBlock}>
            <TouchableOpacity
              style={[styles.passkeyBtn, { backgroundColor: t.ink, opacity: step ? 0.7 : 1 }]}
              onPress={onSubmit}
              disabled={!!step}
              activeOpacity={0.85}
            >
              <Text style={[styles.passkeyBtnText, { color: t.bg }]}>
                {step === 'verifying'
                  ? (mode === 'signin' ? 'Signing in…' : 'Creating account…')
                  : (mode === 'signin' ? 'Sign in' : 'Create account')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
            <Text style={[styles.dividerText, { color: t.dim }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
          </View>

          {/* SSO providers */}
          <View style={styles.ssoBlock}>
            <TouchableOpacity
              style={[styles.ssoBtn, { backgroundColor: '#000' }]}
              onPress={() => onSSO('apple')}
              activeOpacity={0.85}
            >
              <AppleIcon size={18} />
              <Text style={[styles.ssoBtnText, { color: '#fff' }]}>Continue with Apple</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.ssoBtn, { backgroundColor: t.card, borderWidth: 0.5, borderColor: t.hair }]}
              onPress={() => onSSO('google')}
              activeOpacity={0.85}
            >
              <GoogleIcon size={18} />
              <Text style={[styles.ssoBtnText, { color: t.ink }]}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.ssoBtn, { backgroundColor: t.card, borderWidth: 0.5, borderColor: t.hair }]}
              onPress={() => onSSO('microsoft')}
              activeOpacity={0.85}
            >
              <MicrosoftIcon size={18} />
              <Text style={[styles.ssoBtnText, { color: t.ink }]}>Continue with Microsoft</Text>
            </TouchableOpacity>
          </View>

          {/* Enterprise SSO */}
          <TouchableOpacity style={[styles.enterpriseBtn, { borderColor: t.hair }]} activeOpacity={0.7}>
            <WalletIcon color={t.dim} size={14} />
            <Text style={[styles.enterpriseBtnText, { color: t.ink }]}>SSO (SAML · Okta · Workspace)</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }} />

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: t.dim }]}>
              {mode === 'signin' ? 'New to Mintly? ' : 'Already have an account? '}
              <Text
                style={[styles.footerLink, { color: t.accent }]}
                onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              >
                {mode === 'signin' ? 'Create account' : 'Sign in'}
              </Text>
            </Text>
            <Text style={[styles.footerLegal, { color: t.dim }]}>
              By continuing you agree to Mintly's{' '}
              <Text style={{ textDecorationLine: 'underline' }}>Terms</Text>
              {' '}and{' '}
              <Text style={{ textDecorationLine: 'underline' }}>Privacy</Text>.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BiometricOverlay step={step} dark={isDark} onDone={() => setStep(null)} />
    </SafeAreaView>
  );
}

// ── WEB AUTH (split-screen) ──────────────────────────────────
function WebAuth() {
  const { isDark, signIn, signUp, signInWithGoogle } = useAppStore();
  const t = useThemeColors(isDark);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState<'verifying' | 'success' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setStep('verifying');
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password, fullName.trim() || undefined);
      }
      setStep('success');
      setTimeout(() => setStep(null), 800);
    } catch (e: any) {
      setStep(null);
      setError(friendlyAuthError(e));
    }
  };

  const onSSO = async (provider: string) => {
    setError(null);
    if (provider !== 'google') {
      if (typeof window !== 'undefined') {
        window.alert(`Sign in with ${provider[0].toUpperCase() + provider.slice(1)} is not yet enabled.`);
      }
      return;
    }
    setStep('verifying');
    try {
      await signInWithGoogle();
      setStep('success');
      setTimeout(() => setStep(null), 800);
    } catch (e: any) {
      setStep(null);
      // User-cancelled popups aren't really errors — stay quiet.
      if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
      setError(friendlyAuthError(e));
    }
  };

  const brandBg = isDark ? '#1A1A1A' : '#F3EDE2';

  return (
    <View style={[webStyles.root, { backgroundColor: t.bg }]}>
      {/* Left: brand panel */}
      <View style={[webStyles.brandPanel, { backgroundColor: brandBg, borderRightColor: t.hair }]}>
        {/* Logo */}
        <View style={webStyles.brandLogo}>
          <View style={[webStyles.brandLogoIcon, { backgroundColor: t.accent }]}>
            <SparkleIcon color="#fff" size={16} />
          </View>
          <Text style={[webStyles.brandLogoText, { color: t.ink }]}>Mintly</Text>
        </View>

        {/* Hero copy */}
        <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 40 }}>
          <Text style={[webStyles.brandHero, { color: t.ink }]}>
            An AI agent for money, not another spreadsheet.
          </Text>
          <Text style={[webStyles.brandSub, { color: t.dim }]}>
            Mintly reads your receipts from email and SMS, categorizes every charge, and keeps you honest about your budget — with a chat-first interface.
          </Text>
          <View style={webStyles.trustRow}>
            {['SOC 2 Type II', 'E2E encrypted', 'GDPR'].map((badge) => (
              <View key={badge} style={webStyles.trustBadge}>
                <Svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M20 6L9 17l-5-5" />
                </Svg>
                <Text style={[webStyles.trustBadgeText, { color: t.dim }]}>{badge}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* AI quote card */}
        <View style={[webStyles.quoteCard, { backgroundColor: isDark ? 'rgba(245,241,232,0.04)' : '#FFF', borderColor: t.hair }]}>
          <View style={webStyles.quoteCardHeader}>
            <View style={[webStyles.quoteIcon, { backgroundColor: t.accent }]}>
              <SparkleIcon color="#fff" size={11} />
            </View>
            <Text style={[webStyles.quoteLabel, { color: t.accent }]}>Mintly</Text>
          </View>
          <Text style={[webStyles.quoteText, { color: t.ink }]}>
            "You're running 4% over pace, mostly from a one-time Equinox renewal. Food is $92 below March."
          </Text>
        </View>
      </View>

      {/* Right: auth form */}
      <ScrollView style={{ flex: 1 }} contentContainerStyle={webStyles.formPanel} showsVerticalScrollIndicator={false}>
        <View style={webStyles.formInner}>
          <Text style={[webStyles.formTitle, { color: t.ink }]}>Sign in to Mintly</Text>
          <Text style={[webStyles.formSub, { color: t.dim }]}>
            Use a passkey, an identity provider, or your company SSO.
          </Text>

          {/* Full name (sign-up only) */}
          {mode === 'signup' && (
            <View style={webStyles.formFieldWrap}>
              <Text style={[webStyles.webFieldLabel, { color: t.dim }]}>NAME</Text>
              <View style={[webStyles.webFieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
                <TextInput
                  style={[webStyles.webFieldInput, { color: t.ink }]}
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  placeholder="Your name"
                  placeholderTextColor={t.dim}
                />
              </View>
            </View>
          )}

          {/* Email */}
          <View style={webStyles.formFieldWrap}>
            <Text style={[webStyles.webFieldLabel, { color: t.dim }]}>EMAIL</Text>
            <View style={[webStyles.webFieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
              <MailIcon color={t.dim} size={15} />
              <TextInput
                style={[webStyles.webFieldInput, { color: t.ink }]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="you@example.com"
                placeholderTextColor={t.dim}
              />
            </View>
          </View>

          {/* Password */}
          <View style={webStyles.formFieldWrap}>
            <Text style={[webStyles.webFieldLabel, { color: t.dim }]}>PASSWORD</Text>
            <View style={[webStyles.webFieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
              <TextInput
                style={[webStyles.webFieldInput, { color: t.ink }]}
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                secureTextEntry
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                placeholderTextColor={t.dim}
                onSubmitEditing={onSubmit}
              />
            </View>
          </View>

          {/* Inline error */}
          {error && (
            <Text style={[styles.errorText, { color: '#9A5C5C' }]}>{error}</Text>
          )}

          {/* Submit button */}
          <TouchableOpacity
            style={[webStyles.webPasskeyBtn, { backgroundColor: t.ink, opacity: step ? 0.7 : 1 }]}
            onPress={onSubmit}
            disabled={!!step}
            activeOpacity={0.85}
          >
            <Text style={[webStyles.webPasskeyBtnText, { color: t.bg }]}>
              {step === 'verifying'
                ? (mode === 'signin' ? 'Signing in…' : 'Creating account…')
                : (mode === 'signin' ? 'Sign in' : 'Create account')}
            </Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={[webStyles.divider, { marginVertical: 20 }]}>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
            <Text style={[webStyles.dividerText, { color: t.dim }]}>or continue with</Text>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
          </View>

          {/* SSO grid */}
          <View style={webStyles.ssoGrid}>
            {[
              { id: 'google', label: 'Google', icon: <GoogleIcon size={16} /> },
              { id: 'microsoft', label: 'Microsoft', icon: <MicrosoftIcon size={16} /> },
              { id: 'apple', label: 'Apple', icon: <AppleIcon size={16} /> },
            ].map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[webStyles.ssoGridBtn, { backgroundColor: p.id === 'apple' ? '#000' : t.card, borderColor: t.hair }]}
                onPress={() => onSSO(p.id)}
                activeOpacity={0.85}
              >
                {p.icon}
                <Text style={[webStyles.ssoGridBtnText, { color: p.id === 'apple' ? '#fff' : t.ink }]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Enterprise SSO */}
          <TouchableOpacity style={[webStyles.enterpriseBtn, { borderColor: t.hair }]} activeOpacity={0.7}>
            <WalletIcon color={t.dim} size={14} />
            <Text style={[webStyles.enterpriseBtnText, { color: t.ink }]}>
              Enterprise SSO (SAML · Okta · Workspace)
            </Text>
          </TouchableOpacity>

          {/* Footer */}
          <Text style={[webStyles.webFooter, { color: t.dim }]}>
            {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
            <Text
              style={[webStyles.webFooterLink, { color: t.accent }]}
              onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            >
              {mode === 'signin' ? 'Create one' : 'Sign in'}
            </Text>
          </Text>
          <Text style={[webStyles.webLegal, { color: t.dim }]}>
            By continuing you agree to Mintly's{' '}
            <Text style={{ textDecorationLine: 'underline' }}>Terms</Text>
            {' '}and{' '}
            <Text style={{ textDecorationLine: 'underline' }}>Privacy Policy</Text>.
          </Text>
        </View>
      </ScrollView>

      <BiometricOverlay step={step} dark={isDark} onDone={() => setStep(null)} />
    </View>
  );
}

// ── Root export ──────────────────────────────────────────────
export default function AuthScreen() {
  if (Platform.OS === 'web') return <WebAuth />;
  return <MobileAuth />;
}

// ── Shared styles ────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1 },
  mobileContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
    minHeight: SCREEN_H - 80,
  },

  // Logo
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 28 },
  logoIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 17, fontFamily: 'InterBold', letterSpacing: -0.4 },

  // Headline
  headlineBlock: { marginBottom: 24 },
  headline: { fontSize: 32, fontFamily: 'InterBold', letterSpacing: -1, lineHeight: 36 },
  headlineSub: { fontSize: 15, fontFamily: 'Inter', lineHeight: 22, marginTop: 8 },

  // Field
  fieldBlock: { marginBottom: 12 },
  fieldLabel: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8 },
  fieldRow: {
    height: 50, borderRadius: 14, borderWidth: 0.5,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10,
  },
  fieldInput: { flex: 1, fontSize: 15, fontFamily: 'Inter', letterSpacing: -0.1 },

  // Passkey
  passkeyBtn: {
    height: 52, borderRadius: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  passkeyBtnText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },
  passkeyHint: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, marginLeft: 4 },
  passkeyHintText: { fontSize: 11.5, fontFamily: 'JetBrainsMono', letterSpacing: 0.3 },

  // Divider
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 18 },
  dividerLine: { flex: 1, height: 0.5 },
  dividerText: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.8, textTransform: 'uppercase' },

  // SSO
  ssoBlock: { gap: 8, marginBottom: 8 },
  ssoBtn: {
    height: 50, borderRadius: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  ssoBtnText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },

  // Enterprise
  enterpriseBtn: {
    height: 46, borderRadius: 12, borderWidth: 0.5, borderStyle: 'dashed',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginTop: 8,
  },
  enterpriseBtnText: { fontSize: 13, fontFamily: 'InterMedium', letterSpacing: -0.1 },

  // Inline error
  errorText: {
    fontSize: 12.5,
    fontFamily: 'InterMedium',
    marginTop: -4,
    marginBottom: 10,
    marginLeft: 2,
  },

  // Footer
  footer: { marginTop: 28, alignItems: 'center', gap: 10 },
  footerText: { fontSize: 13, fontFamily: 'Inter' },
  footerLink: { fontFamily: 'InterSemiBold' },
  footerLegal: { fontSize: 11, fontFamily: 'Inter', textAlign: 'center', lineHeight: 16 },

  // Overlay
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center', justifyContent: 'center',
  },
  overlayCard: {
    width: 260, padding: 28, borderRadius: 22,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.4, shadowRadius: 40,
    elevation: 20,
  },
  faceIdRing: {
    width: 72, height: 72, borderRadius: 16, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  successCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#4A7A5C',
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  overlayTitle: { fontSize: 16, fontFamily: 'InterSemiBold', letterSpacing: -0.2, marginBottom: 4 },
  overlaySub: { fontSize: 12, fontFamily: 'Inter', textAlign: 'center' },
});

// ── Web-specific styles ──────────────────────────────────────
const webStyles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', minHeight: '100vh' as any },

  // Brand panel
  brandPanel: {
    width: 440, borderRightWidth: 0.5,
    padding: 40, flexDirection: 'column',
  },
  brandLogo: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 0 },
  brandLogoIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  brandLogoText: { fontSize: 17, fontFamily: 'InterBold', letterSpacing: -0.4 },
  brandHero: { fontSize: 40, fontFamily: 'InterBold', letterSpacing: -1.4, lineHeight: 46, marginBottom: 14 },
  brandSub: { fontSize: 14.5, fontFamily: 'Inter', lineHeight: 22, maxWidth: 380 },
  trustRow: { flexDirection: 'row', gap: 14, marginTop: 22, flexWrap: 'wrap' },
  trustBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustBadgeText: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.4, textTransform: 'uppercase' },
  quoteCard: { padding: 18, borderRadius: 14, borderWidth: 0.5 },
  quoteCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  quoteIcon: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  quoteLabel: { fontSize: 11, fontFamily: 'InterBold', letterSpacing: 0.6, textTransform: 'uppercase' },
  quoteText: { fontSize: 13.5, fontFamily: 'Inter', lineHeight: 20 },

  // Form panel
  formPanel: { flexGrow: 1, justifyContent: 'center', padding: 56 },
  formInner: { maxWidth: 400, width: '100%', alignSelf: 'center' },
  formTitle: { fontSize: 28, fontFamily: 'InterBold', letterSpacing: -0.8, marginBottom: 8 },
  formSub: { fontSize: 14, fontFamily: 'Inter', lineHeight: 20, marginBottom: 24 },

  formFieldWrap: { marginBottom: 14 },
  webFieldLabel: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  webFieldRow: {
    height: 46, borderRadius: 10, borderWidth: 0.5,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10,
  },
  webFieldInput: { flex: 1, fontSize: 14, fontFamily: 'Inter' },

  webPasskeyBtn: {
    height: 46, borderRadius: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  webPasskeyBtnText: { fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.1 },
  webPasskeyHint: { fontSize: 11, fontFamily: 'JetBrainsMono', textAlign: 'center', marginTop: 8 },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dividerText: { fontSize: 10, fontFamily: 'InterSemiBold', letterSpacing: 1, textTransform: 'uppercase' },

  ssoGrid: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  ssoGridBtn: {
    flex: 1, height: 44, borderRadius: 10, borderWidth: 0.5,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  ssoGridBtnText: { fontSize: 13, fontFamily: 'InterMedium', textTransform: 'capitalize' },

  enterpriseBtn: {
    height: 44, borderRadius: 10, borderWidth: 0.5, borderStyle: 'dashed',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginBottom: 26,
  },
  enterpriseBtnText: { fontSize: 13, fontFamily: 'InterMedium' },

  webFooter: { fontSize: 13, fontFamily: 'Inter', textAlign: 'center', marginBottom: 14 },
  webFooterLink: { fontFamily: 'InterSemiBold' },
  webLegal: { fontSize: 11, fontFamily: 'Inter', textAlign: 'center', lineHeight: 16 },
});
