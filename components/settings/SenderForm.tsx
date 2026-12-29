import { useState } from 'react';
import { View } from 'react-native';
import { Button, Field } from '@/components/primitives';
import { space } from '@/constants/theme';
import { useAddSender } from '@/hooks/use-senders';
import { ApiError, errorMessage } from '@/lib/api-error';
import { useTranslation } from '@/lib/i18n';

/** Adds an address or a domain whose emails are read. */
export function SenderForm({ source }: { source?: 'onboarding' }) {
  const { t } = useTranslation();
  const add = useAddSender(source);
  const [value, setValue] = useState('');

  const submit = () => {
    const sender = value.trim();
    if (sender && !add.isPending) add.mutate(sender, { onSuccess: () => setValue('') });
  };
  const problem = add.error
    ? add.error instanceof ApiError && add.error.status === 400
      ? t('senders.invalidValue')
      : errorMessage(add.error, t)
    : null;

  return (
    <View style={{ gap: space.sm }}>
      <Field
        label={t('senders.label')}
        placeholder={t('senders.placeholder')}
        value={value}
        onChangeText={(text) => {
          setValue(text);
          add.reset();
        }}
        onSubmitEditing={submit}
        error={problem}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button kind="secondary" icon="plus" label={t('senders.add')} busy={add.isPending} disabled={!value.trim()} onPress={submit} />
    </View>
  );
}
