import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/colors';
import { useAppStore } from '../../store';
import { chatWithAI, parseExpenseFromText } from '../../lib/ai';
import { ChatMessage } from '../../types';
import { CATEGORIES } from '../../constants/categories';
import { fmt } from '../../components/primitives';

export default function ChatScreen() {
  const { isDark, messages, addMessage, addTransaction, budget } = useAppStore();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const bg = isDark ? Colors.backgroundDark : Colors.background;
  const ink = isDark ? Colors.inkDark : Colors.ink;

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    setInput('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg: ChatMessage = {
      id: `u${Date.now()}`,
      from: 'user',
      text: text.trim(),
      timestamp: new Date(),
    };
    addMessage(userMsg);
    setIsTyping(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    // Check for expense intent
    const intent = parseExpenseFromText(text);

    // Build conversation history for Claude
    const history = messages.slice(-8).map((m) => ({
      role: m.from === 'user' ? 'user' as const : 'assistant' as const,
      content: m.text,
    }));
    history.push({ role: 'user', content: text });

    const aiText = await chatWithAI(history, {
      monthlyBudget: budget?.limit_amount,
      spent: budget?.categories.reduce((s, bc) => s + bc.spent, 0),
    });

    setIsTyping(false);

    const aiMsg: ChatMessage = {
      id: `a${Date.now()}`,
      from: 'ai',
      text: aiText,
      timestamp: new Date(),
      receipt: intent ?? undefined,
    };
    addMessage(aiMsg);

    if (intent) {
      await addTransaction({
        date: new Date().toISOString().split('T')[0],
        merchant: intent.merchant,
        amount: intent.amount,
        category: intent.category,
        source: 'chat',
        is_income: intent.amount > 0,
      });
    }

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleMic = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsListening(true);
    // Simulate voice recognition after 2.2s
    setTimeout(() => {
      setIsListening(false);
      sendMessage('Log $18 Uber home');
    }, 2200);
  };

  const suggestions = [
    'How much did I spend on food?',
    'Am I on track this month?',
    'Log $12 lunch at Chipotle',
    'Show my biggest expenses',
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.aiAvatar, { backgroundColor: Colors.accentLight }]}>
            <Text style={{ fontSize: 18 }}>✨</Text>
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: ink }]}>Penny AI</Text>
            <Text style={[styles.headerSub, { color: Colors.muted }]}>Your financial advisor</Text>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onLayout={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} isDark={isDark} ink={ink} />
          ))}
          {isTyping && <TypingIndicator isDark={isDark} />}
          <View style={{ height: 12 }} />
        </ScrollView>

        {/* Suggestions (shown when input empty) */}
        {input.length === 0 && messages.length < 5 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.suggestionsRow}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            {suggestions.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.suggestion, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}
                onPress={() => sendMessage(s)}
              >
                <Text style={[styles.suggestionText, { color: Colors.accent }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Input bar */}
        <View style={[styles.inputBar, { backgroundColor: isDark ? '#141414' : '#FFF', borderTopColor: isDark ? '#222' : '#EEE8DF' }]}>
          <TextInput
            style={[styles.input, { backgroundColor: isDark ? '#1E1E1E' : '#F5F2EC', color: ink }]}
            placeholder={isListening ? 'Listening…' : 'Ask Penny or log an expense…'}
            placeholderTextColor={Colors.muted}
            value={isListening ? '🎙️ Recording…' : input}
            onChangeText={setInput}
            editable={!isListening}
            multiline
            maxLength={500}
          />

          {/* Mic button */}
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <TouchableOpacity
              style={[styles.micBtn, { backgroundColor: isListening ? Colors.danger : (isDark ? '#2A2A2A' : '#F0EDE7') }]}
              onPress={handleMic}
            >
              <Text style={{ fontSize: 18 }}>{isListening ? '⏹' : '🎙'}</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Send button */}
          <TouchableOpacity
            style={[styles.sendBtn, { backgroundColor: input.trim() ? Colors.accent : (isDark ? '#2A2A2A' : '#EDE4D5') }]}
            onPress={() => sendMessage(input)}
            disabled={!input.trim()}
          >
            <Text style={{ fontSize: 18, transform: [{ rotate: '45deg' }] }}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const MessageBubble = ({ message, isDark, ink }: { message: ChatMessage; isDark: boolean; ink: string }) => {
  const isUser = message.from === 'user';
  return (
    <View style={[styles.bubbleWrapper, isUser && styles.bubbleRight]}>
      {!isUser && (
        <View style={[styles.aiAvatarSmall, { backgroundColor: Colors.accentLight }]}>
          <Text style={{ fontSize: 12 }}>✨</Text>
        </View>
      )}
      <View style={{ maxWidth: '78%' }}>
        <View style={[
          styles.bubble,
          isUser
            ? { backgroundColor: Colors.accent }
            : { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }
        ]}>
          <Text style={[styles.bubbleText, { color: isUser ? '#FFF' : ink }]}>
            {message.text}
          </Text>
        </View>
        {message.receipt && (
          <View style={[styles.receiptCard, { backgroundColor: isDark ? '#2A1F10' : '#FFF8EE' }]}>
            <Text style={{ fontSize: 14, marginBottom: 4 }}>
              {CATEGORIES[message.receipt.category!]?.emoji ?? '💳'}{' '}
              <Text style={{ fontFamily: 'InterSemiBold', color: isDark ? '#F5D5A0' : '#8B6F47' }}>
                {message.receipt.merchant}
              </Text>
            </Text>
            <Text style={{ fontSize: 18, fontFamily: 'InterBold', color: Colors.danger }}>
              {fmt(Math.abs(message.receipt.amount ?? 0))}
            </Text>
            <Text style={{ fontSize: 11, color: Colors.muted, marginTop: 2 }}>
              Logged · {CATEGORIES[message.receipt.category!]?.label}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const TypingIndicator = ({ isDark }: { isDark: boolean }) => (
  <View style={[styles.bubbleWrapper]}>
    <View style={[styles.aiAvatarSmall, { backgroundColor: Colors.accentLight }]}>
      <Text style={{ fontSize: 12 }}>✨</Text>
    </View>
    <View style={[styles.bubble, { backgroundColor: isDark ? '#1E1E1E' : '#FFF' }]}>
      <Text style={{ color: Colors.muted, fontSize: 20, letterSpacing: 2 }}>···</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(139,111,71,0.15)',
  },
  aiAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'InterBold',
  },
  headerSub: {
    fontSize: 12,
    fontFamily: 'Inter',
  },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  bubbleWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 12,
  },
  bubbleRight: {
    justifyContent: 'flex-end',
  },
  aiAvatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  bubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  bubbleText: {
    fontSize: 15,
    fontFamily: 'Inter',
    lineHeight: 22,
  },
  receiptCard: {
    marginTop: 6,
    borderRadius: 12,
    padding: 12,
  },
  suggestionsRow: {
    maxHeight: 48,
    marginBottom: 8,
  },
  suggestion: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
    marginRight: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  suggestionText: {
    fontSize: 12,
    fontFamily: 'InterMedium',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 0.5,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: 'Inter',
    maxHeight: 120,
  },
  micBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
