import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView
} from 'react-native';
import { v4 as uuidv4 } from 'uuid';
import { useTheme } from '../../src/theme/useTheme';
import { StudyPriority, usePlannerStore, useTodayTasks } from '../../src/state/plannerStore';
import { getAIProvider } from '../../src/services/ai';
import { useSubscriptionStore } from '../../src/state/subscriptionStore';

export default function PlannerScreen() {
  const { colors } = useTheme();
  const addTask = usePlannerStore((state: any) => state.addTask);
  const toggleTask = usePlannerStore((state: any) => state.toggleTask);
  const todayTasks = useTodayTasks();
  const streak = usePlannerStore((state: any) => state.streak);
  const isPremium = useSubscriptionStore((state: any) => state.isPremium);

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [duration, setDuration] = useState('25');
  const [priority, setPriority] = useState<StudyPriority>('medium');
  const [aiGoal, setAiGoal] = useState('');
  const [aiDaysPerWeek, setAiDaysPerWeek] = useState('5');
  const [aiHoursPerDay, setAiHoursPerDay] = useState('2');
  const [aiSubjects, setAiSubjects] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const handleAddTask = () => {
    if (!title.trim()) return;
    addTask({
      id: uuidv4(),
      title: title.trim(),
      subject: subject.trim() || 'General',
      durationMinutes: Number(duration) || 25,
      priority,
      date: todayStr,
      completed: false
    });
    setTitle('');
    setSubject('');
    setDuration('25');
    setPriority('medium');
  };

  const handleGeneratePlan = async () => {
    if (!isPremium) {
      setError('AI-generated study plans are a Premium feature.');
      return;
    }
    setError(null);
    setAiLoading(true);
    try {
      const ai = getAIProvider();
      const result = await ai.generateStudyPlan({
        goals: aiGoal,
        daysPerWeek: Number(aiDaysPerWeek) || 5,
        hoursPerDay: Number(aiHoursPerDay) || 2,
        subjects: aiSubjects
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      });
      result.tasks.forEach((t) => {
        addTask({
          ...t,
          completed: false
        });
      });
    } catch (e: any) {
      setError(e?.message ?? 'Unable to generate study plan.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.text }]}>Planner</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Keep it simple. Plan today, track your streak, and stay consistent.
        </Text>

        <View style={[styles.streakCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.streakLabel, { color: colors.muted }]}>Current streak</Text>
          <Text style={[styles.streakValue, { color: colors.primary }]}>{streak} days</Text>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Today&apos;s tasks</Text>
          {todayTasks.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              No tasks yet. Add your first block below.
            </Text>
          ) : (
            todayTasks.map((t: any) => (
              <TouchableOpacity
                key={t.id}
                style={[
                  styles.taskRow,
                  {
                    borderColor: t.completed ? colors.success : colors.border,
                    backgroundColor: t.completed ? colors.chipBackground : 'transparent'
                  }
                ]}
                onPress={() => toggleTask(t.id)}
              >
                <View style={styles.taskMain}>
                  <Text
                    style={[
                      styles.taskTitle,
                      {
                        color: colors.text,
                        textDecorationLine: t.completed ? 'line-through' : 'none'
                      }
                    ]}
                  >
                    {t.title}
                  </Text>
                  <Text style={[styles.taskMeta, { color: colors.muted }]}>
                    {t.subject} • {t.durationMinutes} min • {t.priority.toUpperCase()}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Add task</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="What will you study?"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.inputBackground }
            ]}
          />
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="Subject (optional)"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.inputBackground }
            ]}
          />
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={[styles.label, { color: colors.muted }]}>Duration (min)</Text>
              <TextInput
                value={duration}
                onChangeText={setDuration}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    color: colors.text,
                    backgroundColor: colors.inputBackground
                  }
                ]}
              />
            </View>
            <View style={styles.rowItem}>
              <Text style={[styles.label, { color: colors.muted }]}>Priority</Text>
              <View style={styles.chipRow}>
                {(['low', 'medium', 'high'] as StudyPriority[]).map((p) => (
                  <TouchableOpacity
                    key={p}
                    onPress={() => setPriority(p)}
                    style={[
                      styles.chip,
                      {
                        borderColor: priority === p ? colors.primary : colors.border,
                        backgroundColor:
                          priority === p ? colors.chipBackground : colors.inputBackground
                      }
                    ]}
                  >
                    <Text
                      style={{
                        color: priority === p ? colors.primary : colors.muted,
                        fontSize: 12,
                        fontWeight: '500'
                      }}
                    >
                      {p.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleAddTask}
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.primaryButtonText}>Add to today</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>AI study plan</Text>
          <Text style={[styles.sectionHint, { color: colors.muted }]}>
            Describe your goals and let StudyPilot propose a weekly plan. Premium only.
          </Text>
          <TextInput
            value={aiGoal}
            onChangeText={setAiGoal}
            placeholder="Goal (e.g. ace cardio exam in 3 weeks)"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.inputBackground }
            ]}
          />
          <TextInput
            value={aiSubjects}
            onChangeText={setAiSubjects}
            placeholder="Subjects (comma separated)"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { borderColor: colors.border, color: colors.text, backgroundColor: colors.inputBackground }
            ]}
          />
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={[styles.label, { color: colors.muted }]}>Days / week</Text>
              <TextInput
                value={aiDaysPerWeek}
                onChangeText={setAiDaysPerWeek}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    color: colors.text,
                    backgroundColor: colors.inputBackground
                  }
                ]}
              />
            </View>
            <View style={styles.rowItem}>
              <Text style={[styles.label, { color: colors.muted }]}>Hours / day</Text>
              <TextInput
                value={aiHoursPerDay}
                onChangeText={setAiHoursPerDay}
                keyboardType="number-pad"
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    color: colors.text,
                    backgroundColor: colors.inputBackground
                  }
                ]}
              />
            </View>
          </View>
          {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
          <TouchableOpacity
            onPress={handleGeneratePlan}
            disabled={aiLoading}
            style={[
              styles.secondaryButton,
              { borderColor: colors.primary, opacity: aiLoading ? 0.7 : 1 }
            ]}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.primary }]}>
              {aiLoading ? 'Generating...' : 'Generate AI plan'}
            </Text>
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
    paddingTop: 8,
    paddingBottom: 24,
    gap: 12
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 14
  },
  streakCard: {
    borderRadius: 16,
    padding: 14
  },
  streakLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.4
  },
  streakValue: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2
  },
  sectionCard: {
    borderRadius: 16,
    padding: 14,
    gap: 8
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600'
  },
  sectionHint: {
    fontSize: 12
  },
  emptyText: {
    fontSize: 13
  },
  taskRow: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    marginTop: 6
  },
  taskMain: {
    gap: 2
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '500'
  },
  taskMeta: {
    fontSize: 12
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14
  },
  row: {
    flexDirection: 'row',
    gap: 10
  },
  rowItem: {
    flex: 1,
    gap: 4
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.4
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  primaryButton: {
    marginTop: 6,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600'
  },
  secondaryButton: {
    marginTop: 6,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600'
  },
  error: {
    fontSize: 12
  }
});


