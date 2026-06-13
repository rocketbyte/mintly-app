import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform, Animated, Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useThemeColors, type Theme } from '@/constants/theme';
import { useWalletContext } from '@/hooks/use-wallets';
import { useAppStore } from '@/store';
import { ChatAuthor, type ChatMessage } from '@/types';
import { CategoryBadge } from '@/components/CategoryBadge';
import { useTranslation, useCategoryLabel } from '@/lib/i18n';
import { fmt } from '@/components/primitives';

export default function ChatScreen() {
  const isDark = useAppStore((s) => s.isDark);
  const messages = useAppStore((s) => s.messages);
  const isStreaming = useAppStore((s) => s.isStreaming);
  const streamingMessageId = useAppStore((s) => s.streamingMessageId);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const { isReadOnly } = useWalletContext();
  const c = useThemeColors(isDark);
  const { t } = useTranslation();
  const suggestions = [t('chat.suggestion1'), t('chat.suggestion2'), t('chat.suggestion3')];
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
    setTimeout(() => { setIsListening(false); send(t('chat.micDemo')); }, 2200);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={84}>
        <View style={[styles.header, { borderBottomColor: c.hair }]}>
          <View style={[styles.aiAvatar, { backgroundColor: c.accent }]}>
            <Text style={{ color: '#FFF', fontSize: 16 }}>✦</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerName, { color: c.ink }]}>Mintly</Text>
            <Text style={[styles.headerSub, { color: c.dim }]}>{t('chat.subtitle')}</Text>
          </View>
          <Text style={{ color: c.dim, fontSize: 20 }}>⚙</Text>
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
              c={c}
              isDark={isDark}
              isStreaming={isStreaming && m.id === streamingMessageId}
            />
          ))}
          {isListening && (
            <View style={[styles.bubbleRow, { justifyContent: 'flex-end' }]}>
              <View style={[styles.bubble, { backgroundColor: c.ink, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <View key={i} style={[styles.bar, { backgroundColor: c.bg }]} />
                ))}
                <Text style={{ color: c.bg, fontSize: 13, fontFamily: 'Inter' }}>{t('chat.listening')}</Text>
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
          {suggestions.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.suggestion, { backgroundColor: c.card, borderColor: c.hair }]}
              onPress={() => send(s)}
            >
              <Text style={[styles.suggestionText, { color: c.ink }]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={[styles.composer, { backgroundColor: c.bg, borderTopColor: c.hair }]}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              onPress={handleMic}
              style={[styles.micBtn, {
                backgroundColor: isListening ? '#9A5C5C' : c.card,
                shadowColor: '#000', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 1,
              }]}
            >
              <Text style={{ color: isListening ? '#FFF' : c.ink, fontSize: 18 }}>🎙</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={[styles.inputWrap, { backgroundColor: c.card, borderColor: c.hair }]}>
            <TextInput
              style={[styles.input, { color: c.ink }]}
              placeholder={t('chat.inputPlaceholder')}
              placeholderTextColor={c.dim}
              value={isListening ? '' : draft}
              onChangeText={setDraft}
              editable={!isListening && !isReadOnly}
              onSubmitEditing={() => send(draft)}
              returnKeyType="send"
              multiline
            />
          </View>

          <TouchableOpacity
            onPress={() => send(draft)}
            disabled={!draft.trim() || isStreaming}
            style={[styles.sendBtn, {
              backgroundColor: draft.trim() && !isStreaming ? c.accent : (isDark ? '#2A2A2A' : '#EDE4D5'),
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
  c: Theme;
  isDark: boolean;
  isStreaming?: boolean;
}

const Bubble = ({ msg, c, isDark, isStreaming }: BubbleProps) => {
  const categoryLabel = useCategoryLabel();
  const isUser = msg.from === ChatAuthor.User;
  const showTypingDots = !isUser && !msg.text && isStreaming;
  return (
    <View style={[styles.bubbleRow, isUser && { justifyContent: 'flex-end' }]}>
      {!isUser && (
        <View style={[styles.aiDot, { backgroundColor: c.accent }]}>
          <Text style={{ color: '#FFF', fontSize: 11 }}>✦</Text>
        </View>
      )}
      <View style={{ maxWidth: '78%' }}>
        <View style={[
          styles.bubble,
          isUser
            ? { backgroundColor: c.ink, borderBottomRightRadius: 4 }
            : { backgroundColor: c.card, borderBottomLeftRadius: 4, borderWidth: 0.5, borderColor: c.hair },
        ]}>
          {showTypingDots ? (
            <TypingDots color={c.dim} />
          ) : (
            <Text style={[styles.bubbleText, { color: isUser ? c.bg : c.ink }]} selectable>
              {msg.text}
              {!isUser && isStreaming ? <Text style={{ color: c.dim }}>▍</Text> : null}
            </Text>
          )}
        </View>
        {msg.receipt && (
          <View style={[styles.receipt, { backgroundColor: isDark ? 'rgba(245,241,232,0.05)' : '#FAF7F2', borderColor: c.hair }]}>
            <CategoryBadge category={msg.receipt.category ?? 'other'} size={32} radius={8} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.receiptMerchant, { color: c.ink }]}>{msg.receipt.merchant}</Text>
              <Text style={[styles.receiptCat, { color: c.dim, fontFamily: 'JetBrainsMono' }]}>
                {categoryLabel(msg.receipt.category ?? 'other')}
              </Text>
            </View>
            <Text style={[styles.receiptAmt, { color: c.ink, fontFamily: 'JetBrainsMonoMedium' }]}>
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
