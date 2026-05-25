import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, Animated, Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useThemeColors, type Theme } from '@/constants/theme';
import { useAppStore } from '@/store';
import { ChatAuthor, type ChatMessage } from '@/types';
import { CATEGORIES, type CategoryKey } from '@/constants/categories';
import { CategoryIcon } from '@/components/icons';
import { fmt } from '@/components/primitives';

const SUGGESTIONS = [
  'How did I do this week?',
  'Log $24 dinner at Rubirosa',
  'Cancel Netflix from next month',
];

export default function ChatScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const messages = useAppStore((s) => s.messages);
  const isStreaming = useAppStore((s) => s.isStreaming);
  const streamingMessageId = useAppStore((s) => s.streamingMessageId);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const t = useThemeColors(isDark);
  const [draft, setDraft] = useState('');
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.25, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening]);

  const scrollToEnd = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);

  // Auto-scroll as new tokens arrive so the latest streaming text stays in view.
  useEffect(() => {
    if (isStreaming) scrollToEnd();
  }, [messages, isStreaming]);

  const send = async (text: string) => {
    if (!text.trim()) return;
    setDraft('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scrollToEnd();
    await sendMessage(text);
  };

  const handleMic = () => {
    if (isListening) { setIsListening(false); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsListening(true);
    setTimeout(() => { setIsListening(false); send('Log $18 Uber home'); }, 2200);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={84}>
        <View style={[styles.header, { borderBottomColor: t.hair }]}>
          <View style={[styles.aiAvatar, { backgroundColor: t.accent }]}>
            <Text style={{ color: '#FFF', fontSize: 16 }}>✦</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerName, { color: t.ink }]}>Mintly</Text>
            <Text style={[styles.headerSub, { color: t.dim }]}>Your money agent · Advisor</Text>
          </View>
          <Text style={{ color: t.dim, fontSize: 20 }}>⚙</Text>
        </View>

        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.msgList}
          showsVerticalScrollIndicator={false}
          onLayout={scrollToEnd}
        >
          {messages.map((m) => (
            <Bubble
              key={m.id}
              msg={m}
              t={t}
              isDark={isDark}
              isStreaming={isStreaming && m.id === streamingMessageId}
            />
          ))}
          {isListening && (
            <View style={[styles.bubbleRow, { justifyContent: 'flex-end' }]}>
              <View style={[styles.bubble, { backgroundColor: t.ink, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <View key={i} style={[styles.bar, { backgroundColor: t.bg }]} />
                ))}
                <Text style={{ color: t.bg, fontSize: 13, fontFamily: 'Inter' }}>Listening…</Text>
              </View>
            </View>
          )}
          <View style={{ height: 12 }} />
        </ScrollView>

        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 44, marginBottom: 4 }}
          contentContainerStyle={styles.suggestions}
        >
          {SUGGESTIONS.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.suggestion, { backgroundColor: t.card, borderColor: t.hair }]}
              onPress={() => send(s)}
            >
              <Text style={[styles.suggestionText, { color: t.ink }]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={[styles.composer, { backgroundColor: t.bg, borderTopColor: t.hair }]}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              onPress={handleMic}
              style={[styles.micBtn, {
                backgroundColor: isListening ? '#9A5C5C' : t.card,
                shadowColor: '#000', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 1,
              }]}
            >
              <Text style={{ color: isListening ? '#FFF' : t.ink, fontSize: 18 }}>🎙</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={[styles.inputWrap, { backgroundColor: t.card, borderColor: t.hair }]}>
            <TextInput
              style={[styles.input, { color: t.ink }]}
              placeholder="Ask Mintly or log an expense…"
              placeholderTextColor={t.dim}
              value={isListening ? '' : draft}
              onChangeText={setDraft}
              editable={!isListening}
              onSubmitEditing={() => send(draft)}
              returnKeyType="send"
              multiline
            />
          </View>

          <TouchableOpacity
            onPress={() => send(draft)}
            disabled={!draft.trim() || isStreaming}
            style={[styles.sendBtn, {
              backgroundColor: draft.trim() && !isStreaming ? t.accent : (isDark ? '#2A2A2A' : '#EDE4D5'),
            }]}
          >
            <Text style={{ color: '#FFF', fontSize: 16 }}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

interface BubbleProps {
  msg: ChatMessage;
  t: Theme;
  isDark: boolean;
  isStreaming?: boolean;
}

const Bubble = ({ msg, t, isDark, isStreaming }: BubbleProps) => {
  const isUser = msg.from === ChatAuthor.User;
  const showTypingDots = !isUser && !msg.text && isStreaming;
  return (
    <View style={[styles.bubbleRow, isUser && { justifyContent: 'flex-end' }]}>
      {!isUser && (
        <View style={[styles.aiDot, { backgroundColor: t.accent }]}>
          <Text style={{ color: '#FFF', fontSize: 11 }}>✦</Text>
        </View>
      )}
      <View style={{ maxWidth: '78%' }}>
        <View style={[
          styles.bubble,
          isUser
            ? { backgroundColor: t.ink, borderBottomRightRadius: 4 }
            : { backgroundColor: t.card, borderBottomLeftRadius: 4, borderWidth: 0.5, borderColor: t.hair },
        ]}>
          {showTypingDots ? (
            <TypingDots color={t.dim} />
          ) : (
            <Text style={[styles.bubbleText, { color: isUser ? t.bg : t.ink }]} selectable>
              {msg.text}
              {!isUser && isStreaming ? <Text style={{ color: t.dim }}>▍</Text> : null}
            </Text>
          )}
        </View>
        {msg.receipt && (
          <View style={[styles.receipt, { backgroundColor: isDark ? 'rgba(245,241,232,0.05)' : '#FAF7F2', borderColor: t.hair }]}>
            <View style={[styles.receiptTile, { backgroundColor: CATEGORIES[msg.receipt.category!]?.tint ?? '#EEE' }]}>
              <CategoryIcon
                category={(msg.receipt.category as CategoryKey) ?? 'other'}
                color={CATEGORIES[msg.receipt.category!]?.color ?? '#1A1815'}
                size={18}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.receiptMerchant, { color: t.ink }]}>{msg.receipt.merchant}</Text>
              <Text style={[styles.receiptCat, { color: t.dim, fontFamily: 'JetBrainsMono' }]}>
                {CATEGORIES[msg.receipt.category!]?.label}
              </Text>
            </View>
            <Text style={[styles.receiptAmt, { color: t.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
              {fmt(Math.abs(msg.receipt.amount ?? 0))}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const TypingDots = ({ color }: { color: string }) => {
  const dots = [useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current];
  useEffect(() => {
    const animations = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(dot, { toValue: 1, duration: 320, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 320, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      ),
    );
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, []);
  return (
    <View style={{ flexDirection: 'row', gap: 4, paddingVertical: 4 }}>
      {dots.map((opacity, i) => (
        <Animated.View
          key={i}
          style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color, opacity }}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 0.5,
  },
  aiAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  headerName: { fontSize: 16, fontFamily: 'InterSemiBold', letterSpacing: -0.3 },
  headerSub: { fontSize: 12, fontFamily: 'Inter', marginTop: 1 },
  msgList: { paddingHorizontal: 14, paddingTop: 16 },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 10 },
  aiDot: {
    width: 26, height: 26, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4, flexShrink: 0,
  },
  bubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  bubbleText: { fontSize: 14, fontFamily: 'Inter', lineHeight: 21, letterSpacing: -0.1 },
  bar: { width: 3, height: 10, borderRadius: 2 },
  receipt: {
    marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 10, borderRadius: 10, borderWidth: 0.5,
  },
  receiptTile: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  receiptMerchant: { fontSize: 13, fontFamily: 'InterSemiBold' },
  receiptCat: { fontSize: 11, marginTop: 1 },
  receiptAmt: { fontSize: 14, fontFamily: 'InterBold' },
  suggestions: { paddingHorizontal: 14, gap: 6 },
  suggestion: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 100,
    borderWidth: 0.5, flexShrink: 0,
  },
  suggestionText: { fontSize: 12, fontFamily: 'InterMedium' },
  composer: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 8,
    paddingHorizontal: 12, paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
    borderTopWidth: 0.5,
  },
  micBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  inputWrap: {
    flex: 1, borderRadius: 21, paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 0.5, maxHeight: 120,
  },
  input: { fontSize: 14, fontFamily: 'Inter' },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
