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
import { useTranslation } from '@/lib/i18n';
import { useAppStore } from '@/store';

export default function AuthScreen() {
  const isDark = useAppStore((state) => state.isDark);
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const form = useAuthForm();
  const isSignUp = form.mode === 'signup';

  const onSSO = (provider: string) => {
    if (provider === 'google') return form.signInWithProvider('google');
    RNAlert.alert(
      t('auth.comingSoon'),
      t('auth.comingSoonMsg', { provider: `${provider[0].toUpperCase()}${provider.slice(1)}` }),
    );
  };

  const submitLabel = form.step === 'verifying'
    ? (isSignUp ? t('auth.creatingAccount') : t('auth.signingIn'))
    : (isSignUp ? t('auth.createAccount') : t('auth.signIn'));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoRow}>
            <View style={[styles.logoIcon, { backgroundColor: c.accent }]}>
              <SparkleIcon color="#fff" size={18} />
            </View>
            <Text style={[styles.logoText, { color: c.ink }]}>Mintly</Text>
          </View>

          <View style={styles.headlineBlock}>
            <Text style={[styles.headline, { color: c.ink }]}>
              {isSignUp ? t('auth.openWallet') : t('auth.welcomeBack')}
            </Text>
            <Text style={[styles.headlineSub, { color: c.dim }]}>
              {isSignUp ? t('auth.signUpSub') : t('auth.signInSub')}
            </Text>
          </View>

          {isSignUp && (
            <View style={styles.fieldBlock}>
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

          <View style={styles.fieldBlock}>
            <Text style={[styles.fieldLabel, { color: c.dim }]}>{t('auth.email')}</Text>
            <View style={[styles.fieldRow, { backgroundColor: c.card, borderColor: c.hair }]}>
              <MailIcon color={c.dim} size={16} />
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

          <View style={styles.fieldBlock}>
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

          <View style={styles.fieldBlock}>
            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: c.accent, opacity: form.step ? 0.7 : 1 }]}
              onPress={form.submit}
              disabled={!!form.step}
              activeOpacity={0.85}
            >
              <Text style={[styles.submitBtnText, { color: '#FFF' }]}>{submitLabel}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider}>
            <View style={[styles.dividerLine, { backgroundColor: c.hair }]} />
            <Text style={[styles.dividerText, { color: c.dim }]}>{t('auth.or')}</Text>
            <View style={[styles.dividerLine, { backgroundColor: c.hair }]} />
          </View>

          <View style={styles.ssoBlock}>
            <TouchableOpacity style={[styles.ssoBtn, { backgroundColor: '#000' }]} onPress={() => onSSO('apple')} activeOpacity={0.85}>
              <AppleIcon size={18} />
              <Text style={[styles.ssoBtnText, { color: '#fff' }]}>{t('auth.continueWithApple')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.ssoBtn, { backgroundColor: c.card, borderWidth: 0.5, borderColor: c.hair }]}
              onPress={() => onSSO('google')}
              activeOpacity={0.85}
            >
              <GoogleIcon size={18} />
              <Text style={[styles.ssoBtnText, { color: c.ink }]}>{t('auth.continueWithGoogle')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.ssoBtn, { backgroundColor: c.card, borderWidth: 0.5, borderColor: c.hair }]}
              onPress={() => onSSO('microsoft')}
              activeOpacity={0.85}
            >
              <MicrosoftIcon size={18} />
              <Text style={[styles.ssoBtnText, { color: c.ink }]}>{t('auth.continueWithMicrosoft')}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={[styles.enterpriseBtn, { borderColor: c.hair }]} activeOpacity={0.7}>
            <WalletIcon color={c.dim} size={14} />
            <Text style={[styles.enterpriseBtnText, { color: c.ink }]}>{t('auth.sso')}</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }} />

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: c.dim }]}>
              {isSignUp ? t('auth.alreadyHaveAccount') : t('auth.newToMintly')}
              <Text style={[styles.footerLink, { color: c.accent }]} onPress={form.toggleMode}>
                {isSignUp ? t('auth.signIn') : t('auth.createAccount')}
              </Text>
            </Text>
            <Text style={[styles.footerLegal, { color: c.dim }]}>
              {t('auth.byContinuing')}
              <Text style={{ textDecorationLine: 'underline' }}>{t('auth.terms')}</Text>
              {' '}{t('auth.and')}{' '}
              <Text style={{ textDecorationLine: 'underline' }}>{t('auth.privacy')}</Text>.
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
    color: '#D25459',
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
