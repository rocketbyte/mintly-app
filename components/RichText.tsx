import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/primitives';
import { font, space } from '@/constants/theme';
import { useAmountText } from '@/hooks/use-amount-text';
import { parseRichText, type TextSpan } from '@/lib/rich-text';

const STYLES = StyleSheet.create({
  bold: { fontFamily: font.bold },
  italic: { fontStyle: 'italic' },
  code: { fontFamily: font.semibold },
});

const Spans = ({ spans, isHeading }: { spans: TextSpan[]; isHeading?: boolean }) =>
  spans.map(({ text, style }, index) => (
    <Text key={index} weight={isHeading ? 'bold' : 'medium'} style={style === 'plain' ? undefined : STYLES[style]}>
      {text}
    </Text>
  ));

/** Text written by the assistant, with its lists and emphasis. */
export function RichText({ children, isPartial }: { children: string; /** More of it is still to come. */ isPartial?: boolean }) {
  const write = useAmountText();
  return (
    <View style={styles.lines}>
      {parseRichText(write(children, isPartial)).map((line, index) =>
        line.kind === 'item' ? (
          <View key={index} style={styles.item}>
            <Text>{line.marker}</Text>
            <Text style={styles.itemText}>
              <Spans spans={line.spans} />
            </Text>
          </View>
        ) : (
          <Text key={index}>
            <Spans spans={line.spans} isHeading={line.kind === 'heading'} />
          </Text>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  lines: { gap: space.sm },
  item: { flexDirection: 'row', gap: space.sm },
  itemText: { flex: 1 },
});
