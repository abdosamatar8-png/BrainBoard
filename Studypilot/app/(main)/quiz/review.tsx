import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/useTheme';
import { useQuizStore, QuizQuestion, QuizSession } from '../../../src/state/quizStore';
import { getAIProvider } from '../../../src/services/ai';
import { useUsageStore } from '../../../src/state/usageStore';
import { useSubscriptionStore } from '../../../src/state/subscriptionStore';

export default function QuizReviewScreen() {
  const { colors } = useTheme();
  const { quizId } = useLocalSearchParams<{ quizId?: string }>();
  const quiz = useQuizStore((state: any) =>
    quizId
      ? state.quizzes.find((q: any) => q.id === quizId) ?? state.quizzes[0]
      : state.quizzes[0]
  );
  const { getSessionsForQuiz, addSession, updateSession } = useQuizStore();
  const usage = useUsageStore();
  const isPremium = useSubscriptionStore((s) => s.isPremium);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [explanations, setExplanations] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: async (question: QuizQuestion & { quizId: string; userIndex: number }) => {
      if (!usage.canAskExplanation()) {
        throw new Error(
          'You have reached today’s explanation limit. Upgrade to Premium for unlimited help.'
        );
      }
      const ai = getAIProvider();
      const res = await ai.explainAnswer({
        quizId: question.quizId,
        questionId: question.id,
        userAnswerIndex: question.userIndex,
        advanced: isPremium
      });
      return res;
    },
    onSuccess: (data: any, vars: any) => {
      setExplanations((prev: any) => ({
        ...prev,
        [vars.id]: (isPremium && data.advancedExplanation) || data.simpleExplanation
      }));
      usage.recordExplanation();
    },
    onError: (e: any) => {
      setError(e?.message ?? 'Unable to fetch explanation. Please try again.');
    }
  });

  const currentSession: QuizSession | undefined = useMemo(
    () => (quiz ? getSessionsForQuiz(quiz.id)[0] : undefined),
    [quiz, getSessionsForQuiz]
  );

  if (!quiz) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            You haven&apos;t generated any quizzes yet.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleSelectOption = (questionId: string, index: number) => {
    setSelectedOptions((prev) => ({ ...prev, [questionId]: index }));
  };

  const handleSubmit = () => {
    const answers = quiz.questions.map((q) => {
      const selectedIndex = selectedOptions[q.id] ?? -1;
      return {
        questionId: q.id,
        selectedIndex,
        isCorrect: selectedIndex === q.correctIndex
      };
    });

    const session: QuizSession = {
      quizId: quiz.id,
      startedAt: currentSession?.startedAt ?? new Date().toISOString(),
      completedAt: new Date().toISOString(),
      answers
    };
    if (currentSession) {
      updateSession(session);
    } else {
      addSession(session);
    }
    setShowResults(true);
  };

  const totalQuestions = quiz.questions.length;
  const correctCount =
    showResults && quiz
      ? quiz.questions.filter(
          (q: any) => (selectedOptions[q.id] ?? -1) === q.correctIndex
        ).length
      : 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.text }]}>{quiz.title}</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {quiz.numQuestions} questions • {quiz.difficulty.toUpperCase()}
          {quiz.examMode ? ' • Exam mode' : ''}
        </Text>

        {showResults && (
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.summaryTitle, { color: colors.text }]}>Your score</Text>
            <Text style={[styles.summaryScore, { color: colors.primary }]}>
              {correctCount}/{totalQuestions}
            </Text>
          </View>
        )}

        {quiz.questions.map((q: any, index: any) => {
          const selected = selectedOptions[q.id];
          const isCorrect = selected === q.correctIndex;
          return (
            <View key={q.id} style={[styles.questionCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.questionIndex, { color: colors.muted }]}>
                Question {index + 1}
              </Text>
              <Text style={[styles.questionPrompt, { color: colors.text }]}>{q.prompt}</Text>

              {q.options.map((opt: any, i: any) => {
                const isSelected = selected === i;
                const showCorrect = showResults && i === q.correctIndex;
                const showIncorrect = showResults && isSelected && !isCorrect;
                const borderColor = showCorrect
                  ? colors.success
                  : showIncorrect
                  ? colors.error
                  : isSelected
                  ? colors.primary
                  : colors.border;
                const bgColor = isSelected ? colors.chipBackground : 'transparent';
                return (
                  <TouchableOpacity
                    key={i}
                    onPress={() => handleSelectOption(q.id, i)}
                    disabled={showResults}
                    style={[styles.option, { borderColor, backgroundColor: bgColor }]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: showCorrect
                            ? colors.success
                            : showIncorrect
                            ? colors.error
                            : colors.text
                        }
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {showResults && (
                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() =>
                      mutation.mutate({
                        ...q,
                        quizId: quiz.id,
                        userIndex: selected ?? -1
                      })
                    }
                  >
                    {mutation.isPending ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <View style={styles.actionButtonInner}>
                        <Ionicons
                          name="chatbubble-ellipses-outline"
                          size={16}
                          color={colors.primary}
                        />
                        <Text style={[styles.actionLabel, { color: colors.primary }]}>
                          Explain answer
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {explanations[q.id] && (
                <View style={[styles.explanationBubble, { backgroundColor: colors.chipBackground }]}>
                  <Text style={[styles.explanationLabel, { color: colors.muted }]}>
                    Explanation
                  </Text>
                  <Text style={[styles.explanationText, { color: colors.text }]}>
                    {explanations[q.id]}
                  </Text>
                </View>
              )}
            </View>
          );
        })}

        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

        {!showResults && (
          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: colors.primary }]}
            onPress={handleSubmit}
          >
            <Text style={styles.submitButtonText}>Check answers</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 8
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 16
  },
  emptyText: {
    fontSize: 14
  },
  summaryCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 14
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '500'
  },
  summaryScore: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 4
  },
  questionCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 12
  },
  questionIndex: {
    fontSize: 12,
    marginBottom: 4
  },
  questionPrompt: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8
  },
  option: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 6
  },
  optionText: {
    fontSize: 14
  },
  actionsRow: {
    flexDirection: 'row',
    marginTop: 10
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 999
  },
  actionButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500'
  },
  explanationBubble: {
    borderRadius: 12,
    padding: 10,
    marginTop: 8
  },
  explanationLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2
  },
  explanationText: {
    fontSize: 13
  },
  submitButton: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600'
  },
  error: {
    marginTop: 4,
    fontSize: 13
  }
});


