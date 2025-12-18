import React, { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { v4 as uuidv4 } from 'uuid';
import { useTheme } from '../../../src/theme/useTheme';
import { getAIProvider } from '../../../src/services/ai';
import { QuizDifficulty, Quiz } from '../../../src/state/quizStore';
import { useQuizStore } from '../../../src/state/quizStore';
import { useUsageStore } from '../../../src/state/usageStore';
import { useSubscriptionStore } from '../../../src/state/subscriptionStore';

export default function QuizGeneratorScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const addQuiz = useQuizStore((s: any) => s.addQuiz);
  const usage = useUsageStore();
  const isPremium = useSubscriptionStore((s: any) => s.isPremium);

  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');
  const [subject, setSubject] = useState('');
  const [numQuestions, setNumQuestions] = useState('10');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
  const [examMode, setExamMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!usage.canGenerateQuiz()) {
        throw new Error(
          'You have reached today’s quiz limit. Upgrade to Premium for unlimited quizzes.'
        );
      }
      const ai = getAIProvider();
      const quiz = await ai.generateQuiz({
        topic,
        notes: notes.trim() || undefined,
        subject: subject.trim() || undefined,
        numQuestions: Number(numQuestions) || 10,
        difficulty,
        examMode: examMode && isPremium
      });
      return quiz;
    },
    onSuccess: (quiz: any) => {
      const withMeta: Quiz = {
        ...quiz,
        id: quiz.id ?? uuidv4(),
        createdAt: quiz.createdAt ?? new Date().toISOString(),
        title: quiz.title || `Quiz on ${topic || subject || 'topic'}`
      };
      addQuiz(withMeta);
      usage.recordQuizGeneration();
      router.push({ pathname: '/(main)/quiz/review', params: { quizId: withMeta.id } });
    },
    onError: (e: any) => {
      setError(e?.message ?? 'Failed to generate quiz. Please try again.');
    }
  });

  const disabled =
    !topic.trim() && !notes.trim() && !subject.trim() ? true : mutation.isPending;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.text }]}>AI Quiz Maker</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Generate focused MCQs from a topic, your own notes, or a subject.
        </Text>

        <View style={styles.card}>
          <Text style={[styles.label, { color: colors.muted }]}>Topic</Text>
          <TextInput
            value={topic}
            onChangeText={setTopic}
            placeholder="e.g. Cardiac physiology, integration by parts"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }
            ]}
          />

          <Text style={[styles.label, { color: colors.muted }]}>Notes (optional)</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Paste your own notes to personalize questions"
            placeholderTextColor={colors.placeholder}
            multiline
            style={[
              styles.textArea,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }
            ]}
          />

          <Text style={[styles.label, { color: colors.muted }]}>Subject (optional)</Text>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="e.g. Anatomy, Physics, History"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }
            ]}
          />

          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={[styles.label, { color: colors.muted }]}>Questions</Text>
              <TextInput
                value={numQuestions}
                onChangeText={setNumQuestions}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    color: colors.text,
                    backgroundColor: colors.card
                  }
                ]}
              />
            </View>
            <View style={styles.rowItem}>
              <Text style={[styles.label, { color: colors.muted }]}>Difficulty</Text>
              <View style={styles.chipRow}>
                {(['easy', 'medium', 'hard'] as QuizDifficulty[]).map((d) => (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDifficulty(d)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          difficulty === d ? colors.chipBackground : colors.inputBackground,
                        borderColor: difficulty === d ? colors.primary : colors.border
                      }
                    ]}
                  >
                    <Text
                      style={{
                        color: difficulty === d ? colors.primary : colors.muted,
                        fontSize: 12,
                        fontWeight: '500'
                      }}
                    >
                      {d.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.examRow}>
            <TouchableOpacity
            onPress={() => setExamMode((v: any) => !v)}
              disabled={!isPremium}
              style={[
                styles.examToggle,
                {
                  backgroundColor: examMode && isPremium ? colors.chipBackground : 'transparent',
                  borderColor: colors.border
                }
              ]}
            >
              <Text style={[styles.examTitle, { color: colors.text }]}>Exam mode</Text>
              <Text style={[styles.examHint, { color: colors.muted }]}>
                Timed, no hints. Premium only.
              </Text>
            </TouchableOpacity>
          </View>

          {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

          <TouchableOpacity
            onPress={() => {
              setError(null);
              mutation.mutate();
            }}
            disabled={disabled}
            style={[
              styles.primaryButton,
              { backgroundColor: disabled ? colors.border : colors.primary }
            ]}
          >
            {mutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Generate quiz</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16
  },
  card: {
    borderRadius: 18,
    padding: 16,
    backgroundColor: 'transparent',
    gap: 10
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.4
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top'
  },
  row: {
    flexDirection: 'row',
    gap: 10
  },
  rowItem: {
    flex: 1,
    gap: 6
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1
  },
  examRow: {
    marginTop: 6
  },
  examToggle: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12
  },
  examTitle: {
    fontSize: 14,
    fontWeight: '600'
  },
  examHint: {
    fontSize: 12,
    marginTop: 2
  },
  primaryButton: {
    marginTop: 10,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600'
  },
  error: {
    marginTop: 4,
    fontSize: 13
  }
});


