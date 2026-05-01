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
import { Colors } from '../constants/colors';
import { useAppStore } from '../store';

const { width } = Dimensions.get('window');

const STEPS = [
  {
    emoji: '✨',
    title: 'Meet Mintly',
    subtitle: 'Your AI-powered expense tracker that reads your inbox and categorizes every charge automatically.',
    color: '#8B6F47',
  },
  {
    emoji: '📧',
    title: 'Connect your email',
    subtitle: 'Mintly securely scans bank emails and SMS alerts to capture transactions as they happen.',
    color: '#5C7A9A',
    action: 'Connect Gmail',
    action2: 'Connect SMS',
  },
  {
    emoji: '💬',
    title: 'Chat to log expenses',
    subtitle: 'Just say "Log $12 lunch at Chipotle" and Mintly handles the rest — by text or voice.',
    color: '#7A5C9A',
  },
  {
    emoji: '📊',
    title: 'Set your budget',
    subtitle: 'Define monthly limits per category and get smart alerts before you overspend.',
    color: '#5C9A8A',
  },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const { isDark } = useAppStore();

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const finish = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? Colors.backgroundDark : Colors.background }}>
      {/* Skip */}
      <TouchableOpacity style={styles.skip} onPress={finish}>
        <Text style={{ color: Colors.muted, fontSize: 15, fontFamily: 'Inter' }}>Skip</Text>
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        <LinearGradient
          colors={[current.color + '22', current.color + '08']}
          style={styles.emojiCircle}
        >
          <Text style={styles.emoji}>{current.emoji}</Text>
        </LinearGradient>

        <Text style={[styles.stepTitle, { color: isDark ? Colors.inkDark : Colors.ink }]}>
          {current.title}
        </Text>
        <Text style={[styles.stepSubtitle, { color: Colors.muted }]}>
          {current.subtitle}
        </Text>

        {current.action && (
          <View style={styles.connectBtns}>
            <TouchableOpacity style={[styles.connectBtn, { borderColor: current.color }]}>
              <Text style={{ fontSize: 16 }}>📧</Text>
              <Text style={[styles.connectText, { color: current.color }]}>{current.action}</Text>
            </TouchableOpacity>
            {current.action2 && (
              <TouchableOpacity style={[styles.connectBtn, { borderColor: current.color }]}>
                <Text style={{ fontSize: 16 }}>💬</Text>
                <Text style={[styles.connectText, { color: current.color }]}>{current.action2}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>

      {/* Progress dots */}
      <View style={styles.dots}>
        {STEPS.map((_, i) => (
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
          <Text style={styles.nextText}>{isLast ? 'Get started →' : 'Continue →'}</Text>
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
