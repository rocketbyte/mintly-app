import React from 'react';
import {
  Alert as RNAlert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppleIcon,
  GoogleIcon,
  MailIcon,
  MicrosoftIcon,
  SparkleIcon,
  WalletIcon,
} from '@/components/icons';
import { BiometricOverlay } from '@/components/auth/biometric-overlay';
import { useAuthForm } from '@/hooks/use-auth-form';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';

export default function AuthScreen() {
  const isDark = useAppStore((state) => state.isDark);
  const t = useThemeColors(isDark);
  const form = useAuthForm();
  const isSignUp = form.mode === 'signup';

  const onSSO = (provider: string) => {
    if (provider === 'google') return form.signInWithProvider('google');
    RNAlert.alert(
      'Coming soon',
      `Sign in with ${provider[0].toUpperCase()}${provider.slice(1)} is not yet enabled.`,
    );
  };

  const submitLabel = form.step === 'verifying'
    ? (isSignUp ? 'Creating account…' : 'Signing in…')
    : (isSignUp ? 'Create account' : 'Sign in');

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoRow}>
            <View style={[styles.logoIcon, { backgroundColor: t.accent }]}>
              <SparkleIcon color="#fff" size={18} />
            </View>
            <Text style={[styles.logoText, { color: t.ink }]}>Mintly</Text>
          </View>

          <View style={styles.headlineBlock}>
            <Text style={[styles.headline, { color: t.ink }]}>
              {isSignUp ? 'Open your wallet.' : 'Welcome back.'}
            </Text>
            <Text style={[styles.headlineSub, { color: t.dim }]}>
              {isSignUp
                ? 'Create an account in seconds. Your receipts stay private until you approve them.'
                : 'Sign in with a passkey or your identity provider. No passwords — ever.'}
            </Text>
          </View>

          {isSignUp && (
            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: t.dim }]}>NAME</Text>
              <View style={[styles.fieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
                <TextInput
                  style={[styles.fieldInput, { color: t.ink }]}
                  value={form.fullName}
                  onChangeText={form.setFullName}
                  autoCapitalize="words"
                  placeholder="Your name"
                  placeholderTextColor={t.dim}
                />
              </View>
            </View>
          )}

          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: t.dim }]}>EMAIL</Text>
            <View style={[styles.fieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
              <MailIcon color={t.dim} size={16} />
              <TextInput
                style={[styles.fieldInput, { color: t.ink }]}
                value={form.email}
                onChangeText={form.setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="you@example.com"
                placeholderTextColor={t.dim}
              />
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: t.dim }]}>PASSWORD</Text>
            <View style={[styles.fieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
              <TextInput
                style={[styles.fieldInput, { color: t.ink }]}
                value={form.password}
                onChangeText={form.setPassword}
                autoCapitalize="none"
                secureTextEntry
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                placeholder={isSignUp ? 'At least 6 characters' : 'Your password'}
                placeholderTextColor={t.dim}
                onSubmitEditing={form.submit}
              />
            </View>
          </View>

          {form.error && <Text style={styles.errorText}>{form.error}</Text>}

          <View style={styles.fieldBlock}>
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: t.ink, opacity: form.step ? 0.7 : 1 }]}
              onPress={form.submit}
              disabled={!!form.step}
              activeOpacity={0.85}
            >
              <Text style={[styles.submitBtnText, { color: t.bg }]}>{submitLabel}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
            <Text style={[styles.dividerText, { color: t.dim }]}>or</Text>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
          </View>

          <View style={styles.ssoBlock}>
            <TouchableOpacity style={[styles.ssoBtn, { backgroundColor: '#000' }]} onPress={() => onSSO('apple')} activeOpacity={0.85}>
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

          <TouchableOpacity style={[styles.enterpriseBtn, { borderColor: t.hair }]} activeOpacity={0.7}>
            <WalletIcon color={t.dim} size={14} />
            <Text style={[styles.enterpriseBtnText, { color: t.ink }]}>SSO (SAML · Okta · Workspace)</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }} />

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: t.dim }]}>
              {isSignUp ? 'Already have an account? ' : 'New to Mintly? '}
              <Text style={[styles.footerLink, { color: t.accent }]} onPress={form.toggleMode}>
                {isSignUp ? 'Sign in' : 'Create account'}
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

      <BiometricOverlay step={form.step} dark={isDark} onDone={form.resetStep} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 },

  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 28 },
  logoIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 17, fontFamily: 'InterBold', letterSpacing: -0.4 },

  headlineBlock: { marginBottom: 24 },
  headline: { fontSize: 32, fontFamily: 'InterBold', letterSpacing: -1, lineHeight: 36 },
  headlineSub: { fontSize: 15, fontFamily: 'Inter', lineHeight: 22, marginTop: 8 },

  fieldBlock: { marginBottom: 12 },
  fieldLabel: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8 },
  fieldRow: {
    height: 50, borderRadius: 14, borderWidth: 0.5,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10,
  },
  fieldInput: { flex: 1, fontSize: 15, fontFamily: 'Inter', letterSpacing: -0.1 },

  errorText: {
    fontSize: 12.5,
    fontFamily: 'InterMedium',
    color: '#9A5C5C',
    marginTop: -4,
    marginBottom: 10,
    marginLeft: 2,
  },

  submitBtn: {
    height: 52, borderRadius: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  submitBtnText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 18 },
  dividerLine: { flex: 1, height: 0.5 },
  dividerText: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.8, textTransform: 'uppercase' },

  ssoBlock: { gap: 8, marginBottom: 8 },
  ssoBtn: {
    height: 50, borderRadius: 14,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  ssoBtnText: { fontSize: 15, fontFamily: 'InterSemiBold', letterSpacing: -0.2 },

  enterpriseBtn: {
    height: 46, borderRadius: 12, borderWidth: 0.5, borderStyle: 'dashed',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginTop: 8,
  },
  enterpriseBtnText: { fontSize: 13, fontFamily: 'InterMedium', letterSpacing: -0.1 },

  footer: { marginTop: 28, alignItems: 'center', gap: 10 },
  footerText: { fontSize: 13, fontFamily: 'Inter' },
  footerLink: { fontFamily: 'InterSemiBold' },
  footerLegal: { fontSize: 11, fontFamily: 'Inter', textAlign: 'center', lineHeight: 16 },
});
