import React from 'react';
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../src/theme/useTheme';
import { useQuizStore } from '../../src/state/quizStore';
import { usePlannerStore } from '../../src/state/plannerStore';
import { useAuthStore } from '../../src/state/authStore';
import { useSubscriptionStore } from '../../src/state/subscriptionStore';

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const recentQuiz = useQuizStore((s) => s.quizzes[0]);
  const todayTasks = usePlannerStore((s) => s.todayTasks);
  const user = useAuthStore((s) => s.user);
  const isPremium = useSubscriptionStore((s) => s.isPremium);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: colors.muted }]}>
          {user ? `Hi, ${user.email}` : 'Hi, Pilot'}
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>Ready to study?</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Generate a focused quiz or review your plan for today.
        </Text>
      </View>

      <View style={styles.cards}>
        <TouchableOpacity
          style={[styles.cardPrimary, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/(main)/quiz')}
        >
          <Text style={styles.cardLabel}>AI Quiz Maker</Text>
          <Text style={styles.cardTitle}>Create a new quiz</Text>
          <Text style={styles.cardHint}>From topics, notes, or subjects</Text>
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.cardSecondary, { backgroundColor: colors.card }]}
            onPress={() => router.push('/(main)/planner')}
          >
            <Text style={[styles.cardTitleSmall, { color: colors.text }]}>Today&apos;s plan</Text>
            <Text style={[styles.cardHintSmall, { color: colors.muted }]}>
              {todayTasks.length} task{todayTasks.length === 1 ? '' : 's'} scheduled
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.cardSecondary, { backgroundColor: colors.card }]}
            onPress={() => router.push('/(main)/assistant')}
          >
            <Text style={[styles.cardTitleSmall, { color: colors.text }]}>Ask Assistant</Text>
            <Text style={[styles.cardHintSmall, { color: colors.muted }]}>
              Explain answers, simplify topics
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.cardSecondary, { backgroundColor: colors.card }]}
          onPress={() => router.push('/(main)/quiz/review')}
        >
          <Text style={[styles.cardTitleSmall, { color: colors.text }]}>Last quiz</Text>
          <Text style={[styles.cardHintSmall, { color: colors.muted }]}>
            {recentQuiz ? `${recentQuiz.title} • ${recentQuiz.questions.length} questions` : 'No quizzes yet'}
          </Text>
        </TouchableOpacity>

        {!isPremium && (
          <TouchableOpacity
            style={[styles.cardPremium, { borderColor: colors.primary }]}
            onPress={() => router.push('/(main)/subscription')}
          >
            <Text style={[styles.cardPremiumTitle, { color: colors.primary }]}>
              Upgrade to StudyPilot Premium
            </Text>
            <Text style={[styles.cardPremiumHint, { color: colors.muted }]}>
              Unlock unlimited quiz generation, exam mode, and AI study plans.
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16
  },
  header: {
    marginBottom: 24
  },
  greeting: {
    fontSize: 14,
    marginBottom: 4
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 14
  },
  cards: {
    gap: 14
  },
  cardPrimary: {
    borderRadius: 18,
    padding: 18
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginBottom: 4
  },
  cardTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4
  },
  cardHint: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14
  },
  row: {
    flexDirection: 'row',
    gap: 10
  },
  cardSecondary: {
    flex: 1,
    borderRadius: 16,
    padding: 14
  },
  cardTitleSmall: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  cardHintSmall: {
    fontSize: 13
  },
  cardPremium: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1
  },
  cardPremiumTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4
  },
  cardPremiumHint: {
    fontSize: 13
  }
});



