import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  FlatList
} from 'react-native';
import { v4 as uuidv4 } from 'uuid';
import { useTheme } from '../../src/theme/useTheme';
import { ChatMessage, ChatMessageRole } from '../../src/services/ai/types';
import { getAIProvider } from '../../src/services/ai';

const TYPING_DOT_COUNT = 3;

function TypingIndicator() {
  const { colors } = useTheme();
  const animations = Array.from({ length: TYPING_DOT_COUNT }, () => new Animated.Value(0));

  useEffect(() => {
    const loops = animations.map((anim, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(anim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true
          })
        ])
      )
    );
    loops.forEach((loop) => loop.start());
    return () => {
      loops.forEach((loop) => loop.stop());
    };
  }, [animations]);

  return (
    <View style={styles.typingContainer}>
      {animations.map((anim, i) => (
        <Animated.View
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          style={[
            styles.typingDot,
            {
              backgroundColor: colors.muted,
              opacity: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.3, 1]
              }),
              transform: [
                {
                  translateY: anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -2]
                  })
                }
              ]
            }
          ]}
        />
      ))}
    </View>
  );
}

export default function AssistantScreen() {
  const { colors } = useTheme();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: uuidv4(),
      role: 'assistant',
      content:
        "I'm StudyPilot, your study companion. Ask me to explain a quiz answer, simplify a topic, or suggest a revision plan.",
      createdAt: new Date().toISOString()
    }
  ]);
  const [typing, setTyping] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const scrollToEnd = () => {
    if (listRef.current) {
      listRef.current.scrollToEnd({ animated: true });
    }
  };

  useEffect(() => {
    const timeout = setTimeout(scrollToEnd, 50);
    return () => clearTimeout(timeout);
  }, [messages.length, typing]);

  const send = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const userMessage: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setTyping(true);
    try {
      const ai = getAIProvider();
      const result = await ai.chat({
        messages
          .filter((m) => m.role !== 'system')
          .concat(userMessage)
      });
      setMessages((prev) => [...prev, result.message]);
    } finally {
      setTyping(false);
    }
  };

  const renderBubble = (msg: ChatMessage) => {
    const isUser = msg.role === 'user';
    return (
      <View
        style={[
          styles.bubble,
          {
            alignSelf: isUser ? 'flex-end' : 'flex-start',
            backgroundColor: isUser ? colors.primary : colors.card
          }
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            {
              color: isUser ? '#FFFFFF' : colors.text
            }
          ]}
        >
          {msg.content}
        </Text>
      </View>
    );
  };

  const keyExtractor = (item: ChatMessage) => item.id;

  const renderItem = ({ item }: { item: ChatMessage }) => renderBubble(item);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Study Assistant</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Chat about quiz answers, difficult concepts, or study strategies.
          </Text>
        </View>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.messages}
          showsVerticalScrollIndicator={false}
        />
        {typing && (
          <View style={styles.typingWrapper}>
            <TypingIndicator />
          </View>
        )}
        <View style={[styles.composer, { borderTopColor: colors.border }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask a question or paste a quiz question..."
            placeholderTextColor={colors.placeholder}
            multiline
            style={[
              styles.input,
              { color: colors.text, backgroundColor: colors.card, borderColor: colors.border }
            ]}
          />
          <TouchableOpacity
            onPress={send}
            style={[styles.sendButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 13
  },
  messages: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 6
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: '80%'
  },
  bubbleText: {
    fontSize: 14
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 8
  },
  input: {
    flex: 1,
    maxHeight: 120,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14
  },
  sendButton: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  sendText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14
  },
  typingWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 4
  },
  typingContainer: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start'
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3
  }
});



