import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/components/icons';
import { Field, Text } from '@/components/primitives';
import { checkWithSpace } from '@/components/primitives/Choice';
import { pressStyle } from '@/components/primitives/press';
import { Slider } from '@/components/primitives/Slider';
import { CARD_COLORS, cardShine, inkOn, parseColor, toColor, toHueAndTone, type HueAndTone } from '@/constants/card-colors';
import { radius, space, TOUCH } from '@/constants/theme';
import { gradient } from '@/lib/gradient';
import { useTranslation } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { CardVisual, type PrintedCard } from './CardVisual';

const HUES = [0, 60, 120, 180, 240, 300, 360].map((hue) => toColor({ hue, saturation: 75, tone: 50 })).join(', ');

/** A hue only shows in a colour that is not grey, black or white. */
const withHue = ({ saturation, tone }: HueAndTone, hue: number): HueAndTone => ({
  hue,
  saturation: saturation < 25 ? 60 : saturation,
  tone: tone < 8 || tone > 95 ? 45 : tone,
});

interface ColorPickerProps {
  /** The card as it would be printed, in the colour chosen until now. */
  card: PrintedCard & { color: string };
  onChange: (color: string) => void;
}

/** The colour of a card: one of those ready, one made with two sliders, or a code. The card shows it at once. */
export default function ColorPicker({ card, onChange }: ColorPickerProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { color } = card;
  // Black, white and greys have no hue of their own, so what the sliders say is kept apart.
  const [place, setPlace] = useState(() => toHueAndTone(color));
  const [code, setCode] = useState(color);
  const [isLeft, setLeft] = useState(false);

  const choose = (next: string) => {
    setPlace(toHueAndTone(next));
    setCode(next);
    onChange(next);
  };
  const slide = (next: HueAndTone) => {
    setPlace(next);
    setCode(toColor(next));
    onChange(toColor(next));
  };
  const type = (text: string) => {
    setCode(text);
    const typed = parseColor(text);
    if (!typed) return;
    setPlace(toHueAndTone(typed));
    onChange(typed);
  };
  const tones = [0, 25, 50, 75, 100].map((tone) => toColor({ ...place, tone })).join(', ');

  return (
    <>
      <View style={styles.card}>
        <CardVisual card={card} />
      </View>
      <View role="radiogroup" aria-label={t('cards.color.ready')} style={styles.grid}>
        {CARD_COLORS.map(({ key, value }) => {
          const isOn = value === color.toUpperCase();
          return (
            <Pressable
              key={key}
              role="radio"
              aria-checked={isOn}
              aria-label={t(`cards.colors.${key}`)}
              onPress={() => choose(value)}
              {...checkWithSpace(() => choose(value))}
              style={(state) => [styles.cell, { borderColor: isOn ? theme.ink : 'transparent' }, pressStyle(state)]}
            >
              <View style={[styles.color, { backgroundColor: value, borderColor: theme.hair }, gradient(cardShine(value))]}>
                {isOn && <Icon name="check" color={inkOn(value)} />}
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.own}>
        <Text weight="bold" heading={3}>
          {t('cards.color.other')}
        </Text>
        <Slider
          label={t('cards.color.hue')}
          value={place.hue}
          end={360}
          step={2}
          track={`90deg, ${HUES}`}
          color={color}
          format={(degrees) => t('cards.color.hueValue', { degrees: Math.round(degrees), code: color })}
          onChange={(hue) => slide(withHue(place, hue))}
        />
        <Slider
          label={t('cards.color.tone')}
          value={place.tone}
          end={100}
          step={1}
          track={`90deg, ${tones}`}
          color={color}
          format={(percent) => t('cards.color.toneValue', { percent: Math.round(percent), code: color })}
          onChange={(tone) => slide({ ...place, tone })}
        />
      </View>
      <Field
        label={t('cards.color.code')}
        value={code}
        onChangeText={type}
        maxLength={7}
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        onFocus={() => setLeft(false)}
        onBlur={() => {
          setLeft(true);
          if (parseColor(code)) setCode(color);
        }}
        error={isLeft && !parseColor(code) ? t('cards.color.codeError') : undefined}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 260, alignSelf: 'center' },
  // Six in a row, each as large as a finger needs on the smallest phones.
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  cell: { width: `${100 / 6}%`, minHeight: TOUCH, padding: 3, borderWidth: 2, borderRadius: radius.control },
  color: { height: 44, borderRadius: 11, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  own: { gap: space.xs },
});
