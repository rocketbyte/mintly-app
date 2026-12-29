import { useState } from 'react';
import { View } from 'react-native';
import { Button, Field } from '@/components/primitives';
import { Segmented } from '@/components/primitives/Choice';
import { space } from '@/constants/theme';
import { useDecimalInput } from '@/hooks/use-decimal-input';
import { useTranslation } from '@/lib/i18n';

/** From pesos to dollars a rate is as small as 0.0171. */
const RATE_DECIMALS = 8;

/** Changes the amount by an exchange rate, for a purchase that was recorded in the wrong currency. */
export function ConvertAmount({ amount, onConvert }: { amount: number | null; onConvert: (amount: number) => void }) {
  const { t } = useTranslation();
  const clean = useDecimalInput(RATE_DECIMALS);
  const [isOpen, setOpen] = useState(false);
  const [rate, setRate] = useState('');
  const [operation, setOperation] = useState<'multiply' | 'divide'>('multiply');
  if (!isOpen) return <Button kind="quiet" icon="currency" label={t('txActions.convertAmount')} onPress={() => setOpen(true)} style={{ alignSelf: 'flex-start' }} />;

  const value = Number(rate);
  const isReady = value > 0 && !!amount;
  return (
    <View style={{ gap: space.sm, paddingTop: space.sm }}>
      <Field
        label={t('txActions.rate')}
        value={rate}
        onChangeText={(text) => setRate(clean(text))}
        keyboardType="decimal-pad"
        placeholder="58.5"
      />
      <Segmented
        label={t('txActions.convertAmount')}
        value={operation}
        onChange={setOperation}
        options={[
          { value: 'multiply', label: t('txActions.multiply') },
          { value: 'divide', label: t('txActions.divide') },
        ]}
      />
      <Button
        kind="secondary"
        label={t('txActions.convert')}
        disabled={!isReady}
        onPress={() => {
          onConvert(Math.round((operation === 'multiply' ? amount! * value : amount! / value) * 100) / 100);
          setOpen(false);
          setRate('');
        }}
      />
    </View>
  );
}
