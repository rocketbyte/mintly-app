import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AppleIcon,
  GoogleIcon,
  MailIcon,
  MicrosoftIcon,
  WalletIcon,
} from '@/components/icons';
import { BrandPanel } from '@/components/auth/brand-panel.web';
import { useAuthForm } from '@/hooks/use-auth-form';
import { useThemeColors } from '@/constants/theme';
import { useAppStore } from '@/store';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { SparkleIcon } from '@/components/icons';

type SsoProvider = 'google' | 'apple' | 'microsoft';

const SSO_PROVIDERS: ReadonlyArray<{ id: SsoProvider; label: string; icon: React.ReactNode }> = [
  { id: 'google', label: 'Google', icon: <GoogleIcon size={16} /> },
  { id: 'microsoft', label: 'Microsoft', icon: <MicrosoftIcon size={16} /> },
  { id: 'apple', label: 'Apple', icon: <AppleIcon size={16} /> },
];

function alertNotImplemented(provider: SsoProvider) {
  if (typeof window !== 'undefined') {
    window.alert(`Sign in with ${provider[0].toUpperCase()}${provider.slice(1)} is not yet enabled.`);
  }
}

export default function AuthScreenWeb() {
  const isDark = useAppStore((state) => state.isDark);
  const t = useThemeColors(isDark);
  const form = useAuthForm();
  const { isDesktop } = useBreakpoint();
  const isSignUp = form.mode === 'signup';

  const onSSO = (provider: SsoProvider) => {
    if (provider === 'google') return form.signInWithProvider('google');
    alertNotImplemented(provider);
  };

  const submitLabel = form.step === 'verifying'
    ? (isSignUp ? 'Creating account…' : 'Signing in…')
    : (isSignUp ? 'Create account' : 'Sign in');

  return (
    <View style={[styles.root, { backgroundColor: t.bg }, !isDesktop && styles.rootStacked]}>
      {isDesktop ? (
        <BrandPanel isDark={isDark} />
      ) : (
        <View style={styles.compactBrand}>
          <View style={[styles.compactBrandIcon, { backgroundColor: t.accent }]}>
            <SparkleIcon color="#fff" size={14} />
          </View>
          <Text style={[styles.compactBrandText, { color: t.ink }]}>Mintly</Text>
        </View>
      )}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.formPanel, !isDesktop && styles.formPanelCompact]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formInner}>
          <Text style={[styles.formTitle, { color: t.ink }]}>Sign in to Mintly</Text>
          <Text style={[styles.formSub, { color: t.dim }]}>
            Use a passkey, an identity provider, or your company SSO.
          </Text>

          {isSignUp && (
            <View style={styles.fieldWrap}>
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

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: t.dim }]}>EMAIL</Text>
            <View style={[styles.fieldRow, { backgroundColor: t.card, borderColor: t.hair }]}>
              <MailIcon color={t.dim} size={15} />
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

          <View style={styles.fieldWrap}>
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

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: t.ink, opacity: form.step ? 0.7 : 1 }]}
            onPress={form.submit}
            disabled={!!form.step}
            activeOpacity={0.85}
          >
            <Text style={[styles.submitBtnText, { color: t.bg }]}>{submitLabel}</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
            <Text style={[styles.dividerText, { color: t.dim }]}>or continue with</Text>
            <View style={[styles.dividerLine, { backgroundColor: t.hair }]} />
          </View>

          <View style={styles.ssoGrid}>
            {SSO_PROVIDERS.map((provider) => {
              const isApple = provider.id === 'apple';
              return (
                <TouchableOpacity
                  key={provider.id}
                  style={[styles.ssoBtn, { backgroundColor: isApple ? '#000' : t.card, borderColor: t.hair }]}
                  onPress={() => onSSO(provider.id)}
                  activeOpacity={0.85}
                >
                  {provider.icon}
                  <Text style={[styles.ssoBtnText, { color: isApple ? '#fff' : t.ink }]}>
                    {provider.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={[styles.enterpriseBtn, { borderColor: t.hair }]} activeOpacity={0.7}>
            <WalletIcon color={t.dim} size={14} />
            <Text style={[styles.enterpriseBtnText, { color: t.ink }]}>
              Enterprise SSO (SAML · Okta · Workspace)
            </Text>
          </TouchableOpacity>

          <Text style={[styles.footer, { color: t.dim }]}>
            {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
            <Text style={[styles.footerLink, { color: t.accent }]} onPress={form.toggleMode}>
              {isSignUp ? 'Sign in' : 'Create one'}
            </Text>
          </Text>
          <Text style={[styles.legal, { color: t.dim }]}>
            By continuing you agree to Mintly's{' '}
            <Text style={{ textDecorationLine: 'underline' }}>Terms</Text>
            {' '}and{' '}
            <Text style={{ textDecorationLine: 'underline' }}>Privacy Policy</Text>.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', minHeight: '100vh' as any },
  rootStacked: { flexDirection: 'column' },

  compactBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  compactBrandIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  compactBrandText: { fontSize: 16, fontFamily: 'InterBold', letterSpacing: -0.4 },

  formPanel: { flexGrow: 1, justifyContent: 'center', padding: 56 },
  formPanelCompact: { padding: 20, paddingTop: 32, paddingBottom: 40, justifyContent: 'flex-start' },
  formInner: { maxWidth: 400, width: '100%', alignSelf: 'center' },
  formTitle: { fontSize: 28, fontFamily: 'InterBold', letterSpacing: -0.8, marginBottom: 8 },
  formSub: { fontSize: 14, fontFamily: 'Inter', lineHeight: 20, marginBottom: 24 },

  fieldWrap: { marginBottom: 14 },
  fieldLabel: { fontSize: 11, fontFamily: 'InterSemiBold', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  fieldRow: {
    height: 46, borderRadius: 10, borderWidth: 0.5,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10,
  },
  fieldInput: { flex: 1, fontSize: 14, fontFamily: 'Inter' },

  errorText: {
    fontSize: 12.5,
    fontFamily: 'InterMedium',
    color: '#9A5C5C',
    marginTop: -4,
    marginBottom: 10,
    marginLeft: 2,
  },

  submitBtn: {
    height: 46, borderRadius: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
  },
  submitBtnText: { fontSize: 14, fontFamily: 'InterSemiBold', letterSpacing: -0.1 },

  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 20 },
  dividerLine: { flex: 1, height: 0.5 },
  dividerText: { fontSize: 10, fontFamily: 'InterSemiBold', letterSpacing: 1, textTransform: 'uppercase' },

  ssoGrid: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  ssoBtn: {
    flex: 1, height: 44, borderRadius: 10, borderWidth: 0.5,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  ssoBtnText: { fontSize: 13, fontFamily: 'InterMedium', textTransform: 'capitalize' },

  enterpriseBtn: {
    height: 44, borderRadius: 10, borderWidth: 0.5, borderStyle: 'dashed',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginBottom: 26,
  },
  enterpriseBtnText: { fontSize: 13, fontFamily: 'InterMedium' },

  footer: { fontSize: 13, fontFamily: 'Inter', textAlign: 'center', marginBottom: 14 },
  footerLink: { fontFamily: 'InterSemiBold' },
  legal: { fontSize: 11, fontFamily: 'Inter', textAlign: 'center', lineHeight: 16 },
});
