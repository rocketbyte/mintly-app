import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/primitives';
import { font, space } from '@/constants/theme';
import { parseRichText, type TextSpan } from '@/lib/rich-text';

const STYLES = StyleSheet.create({
  bold: { fontFamily: font.semibold },
  italic: { fontStyle: 'italic' },
  code: { fontFamily: font.medium },
});

const Spans = ({ spans, isHeading }: { spans: TextSpan[]; isHeading?: boolean }) =>
  spans.map(({ text, style }, index) => (
    <Text key={index} weight={isHeading ? 'semibold' : 'regular'} style={style === 'plain' ? undefined : STYLES[style]}>
      {text}
    </Text>
  ));

/** Text written by the assistant, with its lists and emphasis. */
export function RichText({ children }: { children: string }) {
  return (
    <View style={styles.lines}>
      {parseRichText(children).map((line, index) =>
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
