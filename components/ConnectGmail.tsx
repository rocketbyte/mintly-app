import { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, Text } from '@/components/primitives';
import { space } from '@/constants/theme';
import { googleAddress, useConnectGmail } from '@/hooks/use-connect-gmail';
import { errorMessage } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Links the Gmail account whose bank emails become transactions. Asks for the address only when it is not known. */
export function ConnectGmail({ label }: { label?: string }) {
  const { t } = useTranslation();
  const connect = useConnectGmail();
  const [known] = useState(googleAddress);
  const [typed, setTyped] = useState('');
  const [isWrong, setWrong] = useState(false);

  const submit = () => {
    const email = known ?? typed.trim();
    setWrong(!EMAIL.test(email));
    if (EMAIL.test(email)) connect.mutate(email);
  };

  return (
    <View style={{ gap: space.md }}>
      {!known && (
        <Field
          label={t('gmail.address')}
          value={typed}
          onChangeText={setTyped}
          onSubmitEditing={submit}
          error={isWrong ? t('members.enterValidEmail') : null}
          placeholder={t('auth.emailPlaceholder')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
      )}
      <Button icon="mail" label={label ?? t('gmail.connect')} onPress={submit} busy={connect.isPending} />
      {connect.isError && (
        <Text size="label" tone="neg" role="alert">
          {errorMessage(connect.error, t)}
        </Text>
      )}
    </View>
  );
}
