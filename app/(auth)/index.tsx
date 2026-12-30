import { StyleSheet, View } from 'react-native';
import { BrandPanel } from '@/components/auth/BrandPanel';
import { GoogleIcon, Logo } from '@/components/icons';
import { Button, Field, Notice, Screen, Text } from '@/components/primitives';
import { APP_NAME } from '@/constants/brand';
import { space } from '@/constants/theme';
import { useAuthForm } from '@/hooks/use-auth-form';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useTranslation } from '@/lib/i18n';

export default function SignInPage() {
  const { isDesktop } = useBreakpoint();
  return (
    <View style={styles.page}>
      {isDesktop && <BrandPanel />}
      <View style={styles.form}>
        <Screen header={isDesktop ? <View style={styles.space} /> : <Brand />}>
          <SignInForm />
        </Screen>
      </View>
    </View>
  );
}

function Brand() {
  return (
    <View style={styles.brand}>
      <Logo />
      <Text size="figure" weight="bold">
        {APP_NAME}
      </Text>
    </View>
  );
}

function SignInForm() {
  const { t } = useTranslation();
  const form = useAuthForm();
  const { isSignUp } = form;
  return (
    <>
      <View style={styles.heading}>
        <Text size="figure" weight="bold" heading={1}>
          {t(isSignUp ? 'auth.openWallet' : 'auth.welcomeBack')}
        </Text>
        <Text tone="dim">{t(isSignUp ? 'auth.signUpSub' : 'auth.signInSub')}</Text>
      </View>

      <Button
        kind="secondary"
        start={<GoogleIcon size={18} />}
        label={t('auth.continueWithGoogle')}
        style={styles.google}
        busy={form.busy === 'google'}
        disabled={form.busy === 'password'}
        onPress={form.withGoogle}
      />
      <Text size="label" tone="dim" style={styles.or}>
        {t('auth.or')}
      </Text>

      {isSignUp && (
        <Field
          label={t('auth.name')}
          placeholder={t('auth.namePlaceholder')}
          value={form.fullName}
          onChangeText={form.setFullName}
          autoCapitalize="words"
          autoComplete="name"
        />
      )}
      <Field
        label={t('auth.email')}
        placeholder={t('auth.emailPlaceholder')}
        value={form.email}
        onChangeText={form.setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
      />
      <Field
        label={t('auth.password')}
        help={isSignUp ? t('auth.passwordSignupPlaceholder') : undefined}
        value={form.password}
        onChangeText={form.setPassword}
        onSubmitEditing={form.submit}
        secureTextEntry
        autoCapitalize="none"
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
      />
      {form.error && (
        <Notice kind="bad" live>
          {t(form.error)}
        </Notice>
      )}
      <Button
        label={t(isSignUp ? 'auth.createAccount' : 'auth.signIn')}
        busy={form.busy === 'password'}
        disabled={form.busy === 'google'}
        onPress={form.submit}
      />

      <View style={styles.other}>
        <Text tone="dim">{t(isSignUp ? 'auth.alreadyHaveAccount' : 'auth.newToMintly')}</Text>
        <Button kind="quiet" label={t(isSignUp ? 'auth.signIn' : 'auth.createAccount')} onPress={form.toggleMode} />
      </View>
      <Text size="caption" tone="dim">
        {t('auth.byContinuing')}
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row' },
  form: { flex: 1, minWidth: 0 },
  space: { height: space.xxl * 3 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 56, paddingHorizontal: space.lg },
  heading: { gap: space.xs, paddingTop: space.lg },
  google: { alignSelf: 'stretch', minHeight: 48 },
  or: { textAlign: 'center' },
  other: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.xs },
});
