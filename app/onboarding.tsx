import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import { useTranslation, type TranslationKey } from '@/lib/i18n';
import { useAppStore } from '@/store';

const { width } = Dimensions.get('window');

// Visual-only step metadata; text resolves from the i18n catalog by index so
// the whole flow translates (see `onboarding.*` keys).
const STEP_VISUALS: {
  emoji: string;
  color: string;
  titleKey: TranslationKey;
  subKey: TranslationKey;
  hasActions?: boolean;
}[] = [
  { emoji: '✨', color: '#8B6F47', titleKey: 'onboarding.step1Title', subKey: 'onboarding.step1Sub' },
  { emoji: '📧', color: '#5C7A9A', titleKey: 'onboarding.step2Title', subKey: 'onboarding.step2Sub', hasActions: true },
  { emoji: '💬', color: '#7A5C9A', titleKey: 'onboarding.step3Title', subKey: 'onboarding.step3Sub' },
  { emoji: '📊', color: '#5C9A8A', titleKey: 'onboarding.step4Title', subKey: 'onboarding.step4Sub' },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const { isDark } = useAppStore();
  const { t } = useTranslation();

  const current = STEP_VISUALS[step];
  const isLast = step === STEP_VISUALS.length - 1;

  const finish = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.backgroundDark : Colors.background }}>
      <TouchableOpacity style={styles.skip} onPress={finish}>
        <Text style={{ color: Colors.muted, fontSize: 15, fontFamily: 'Inter' }}>{t('onboarding.skip')}</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <LinearGradient
          colors={[current.color + '22', current.color + '08']}
          style={styles.emojiCircle}
        >
          <Text style={styles.emoji}>{current.emoji}</Text>
        </LinearGradient>

        <Text style={[styles.stepTitle, { color: isDark ? Colors.inkDark : Colors.ink }]}>
          {t(current.titleKey)}
        </Text>
        <Text style={[styles.stepSubtitle, { color: Colors.muted }]}>
          {t(current.subKey)}
        </Text>

        {current.hasActions && (
          <View style={styles.connectBtns}>
            <TouchableOpacity style={[styles.connectBtn, { borderColor: current.color }]}>
              <Text style={{ fontSize: 16 }}>📧</Text>
              <Text style={[styles.connectText, { color: current.color }]}>{t('onboarding.connectGmail')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.connectBtn, { borderColor: current.color }]}>
              <Text style={{ fontSize: 16 }}>💬</Text>
              <Text style={[styles.connectText, { color: current.color }]}>{t('onboarding.connectSms')}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.dots}>
        {STEP_VISUALS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i === step ? current.color : (isDark ? '#333' : '#DDD'),
                width: i === step ? 20 : 8,
              },
            ]}
          />
        ))}
      </View>

      {/* Next / Finish */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: current.color }]}
          onPress={isLast ? finish : () => setStep((s) => s + 1)}
        >
          <Text style={styles.nextText}>{isLast ? t('onboarding.getStarted') : t('onboarding.continue')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  skip: {
    alignSelf: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emojiCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  emoji: { fontSize: 56 },
  stepTitle: {
    fontSize: 30,
    fontFamily: 'InterBold',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 16,
  },
  stepSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter',
    lineHeight: 24,
    textAlign: 'center',
  },
  connectBtns: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  connectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  connectText: {
    fontSize: 15,
    fontFamily: 'InterSemiBold',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 24,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    transition: 'all 0.3s',
  } as any,
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  nextBtn: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  nextText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'InterSemiBold',
  },
});
