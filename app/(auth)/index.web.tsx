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
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { SparkleIcon } from '@/components/icons';

type SsoProvider = 'google' | 'apple' | 'microsoft';

const SSO_PROVIDERS: ReadonlyArray<{ id: SsoProvider; label: string; icon: React.ReactNode }> = [
  { id: 'google', label: 'Google', icon: <GoogleIcon size={16} /> },
  { id: 'microsoft', label: 'Microsoft', icon: <MicrosoftIcon size={16} /> },
  { id: 'apple', label: 'Apple', icon: <AppleIcon size={16} /> },
];

export default function AuthScreenWeb() {
  const isDark = useAppStore((state) => state.isDark);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const form = useAuthForm();
  const { isDesktop } = useBreakpoint();
  const isSignUp = form.mode === 'signup';

  const onSSO = (provider: SsoProvider) => {
    if (provider === 'google') return form.signInWithProvider('google');
    if (typeof window !== 'undefined') {
      window.alert(t('auth.comingSoonMsg', { provider: `${provider[0].toUpperCase()}${provider.slice(1)}` }));
    }
  };

  const submitLabel = form.step === 'verifying'
    ? (isSignUp ? t('auth.creatingAccount') : t('auth.signingIn'))
    : (isSignUp ? t('auth.createAccount') : t('auth.signIn'));

  return (
    <View style={[styles.root, { backgroundColor: c.bg }, !isDesktop && styles.rootStacked]}>
      {isDesktop ? (
        <BrandPanel isDark={isDark} />
      ) : (
        <View style={styles.compactBrand}>
          <View style={[styles.compactBrandIcon, { backgroundColor: c.accent }]}>
            <SparkleIcon color="#fff" size={14} />
          </View>
          <Text style={[styles.compactBrandText, { color: c.ink }]}>Mintly</Text>
        </View>
      )}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.formPanel, !isDesktop && styles.formPanelCompact]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formInner}>
          <Text style={[styles.formTitle, { color: c.ink }]}>{t('auth.signInToMintly')}</Text>
          <Text style={[styles.formSub, { color: c.dim }]}>
            {t('auth.webSub')}
          </Text>

          {isSignUp && (
            <View style={styles.fieldWrap}>
              <Text style={[styles.fieldLabel, { color: c.dim }]}>{t('auth.name')}</Text>
              <View style={[styles.fieldRow, { backgroundColor: c.card, borderColor: c.hair }]}>
                <TextInput
                  style={[styles.fieldInput, { color: c.ink }]}
                  value={form.fullName}
                  onChangeText={form.setFullName}
                  autoCapitalize="words"
                  placeholder={t('auth.namePlaceholder')}
                  placeholderTextColor={c.dim}
                />
              </View>
            </View>
          )}

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: c.dim }]}>{t('auth.email')}</Text>
            <View style={[styles.fieldRow, { backgroundColor: c.card, borderColor: c.hair }]}>
              <MailIcon color={c.dim} size={15} />
              <TextInput
                style={[styles.fieldInput, { color: c.ink }]}
                value={form.email}
                onChangeText={form.setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder={t('auth.emailPlaceholder')}
                placeholderTextColor={c.dim}
              />
            </View>
          </View>

          <View style={styles.fieldWrap}>
            <Text style={[styles.fieldLabel, { color: c.dim }]}>{t('auth.password')}</Text>
            <View style={[styles.fieldRow, { backgroundColor: c.card, borderColor: c.hair }]}>
              <TextInput
                style={[styles.fieldInput, { color: c.ink }]}
                value={form.password}
                onChangeText={form.setPassword}
                autoCapitalize="none"
                secureTextEntry
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                placeholder={isSignUp ? t('auth.passwordSignupPlaceholder') : t('auth.passwordSigninPlaceholder')}
                placeholderTextColor={c.dim}
                onSubmitEditing={form.submit}
              />
            </View>
          </View>

          {form.error && <Text style={styles.errorText}>{form.error}</Text>}

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: c.accent, opacity: form.step ? 0.7 : 1 }]}
            onPress={form.submit}
            disabled={!!form.step}
            activeOpacity={0.85}
          >
            <Text style={[styles.submitBtnText, { color: '#FFF' }]}>{submitLabel}</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: c.hair }]} />
            <Text style={[styles.dividerText, { color: c.dim }]}>{t('auth.orContinueWith')}</Text>
            <View style={[styles.dividerLine, { backgroundColor: c.hair }]} />
          </View>

          <View style={styles.ssoGrid}>
            {SSO_PROVIDERS.map((provider) => {
              const isApple = provider.id === 'apple';
              return (
                <TouchableOpacity
                  key={provider.id}
                  style={[styles.ssoBtn, { backgroundColor: isApple ? '#000' : c.card, borderColor: c.hair }]}
                  onPress={() => onSSO(provider.id)}
                  activeOpacity={0.85}
                >
                  {provider.icon}
                  <Text style={[styles.ssoBtnText, { color: isApple ? '#fff' : c.ink }]}>
                    {provider.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={[styles.enterpriseBtn, { borderColor: c.hair }]} activeOpacity={0.7}>
            <WalletIcon color={c.dim} size={14} />
            <Text style={[styles.enterpriseBtnText, { color: c.ink }]}>
              {t('auth.enterpriseSso')}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.footer, { color: c.dim }]}>
            {isSignUp ? t('auth.alreadyHaveAccount') : t('auth.dontHaveAccount')}
            <Text style={[styles.footerLink, { color: c.accent }]} onPress={form.toggleMode}>
              {isSignUp ? t('auth.signIn') : t('auth.createOne')}
            </Text>
          </Text>
          <Text style={[styles.legal, { color: c.dim }]}>
            {t('auth.byContinuing')}
            <Text style={{ textDecorationLine: 'underline' }}>{t('auth.terms')}</Text>
            {' '}{t('auth.and')}{' '}
            <Text style={{ textDecorationLine: 'underline' }}>{t('auth.privacyPolicy')}</Text>.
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
    color: '#D25459',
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
