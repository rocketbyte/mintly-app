import { View } from 'react-native';
import { Text } from './Text';

/** A name and its value. Beside another when both fit; a value never breaks to make room. */
export function Stat({ label, value, tone }: { label: string; value: string; tone?: 'ink' | 'neg' }) {
  return (
    <View style={{ flexGrow: 1, minWidth: '40%', maxWidth: '100%' }}>
      <Text size="label" tone="dim">
        {label}
      </Text>
      <Text weight="semibold" figures tone={tone}>
        {value}
      </Text>
    </View>
  );
}

