import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../src/theme/useTheme';
import { useSubscriptionStore } from '../../src/state/subscriptionStore';

export default function SubscriptionScreen() {
  const { colors } = useTheme();
  const { isPremium, initialize, purchaseMonthly, purchaseYearly } = useSubscriptionStore();
  const [loading, setLoading] = useState(true);
  const [purchaseLoading, setPurchaseLoading] = useState<'monthly' | 'yearly' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      try {
        await initialize();
      } catch (e: any) {
        setError(e?.message ?? 'Unable to load subscription status.');
      } finally {
        setLoading(false);
      }
    };
    void run();
  }, [initialize]);

  const buy = async (type: 'monthly' | 'yearly') => {
    setError(null);
    setPurchaseLoading(type);
    try {
      if (type === 'monthly') {
        await purchaseMonthly();
      } else {
        await purchaseYearly();
      }
    } catch (e: any) {
      setError(e?.message ?? 'Purchase failed. Please try again.');
    } finally {
      setPurchaseLoading(null);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>StudyPilot Premium</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Unlock unlimited AI quiz generation, exam mode, advanced explanations, and AI study plans.
        </Text>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            {isPremium && (
              <View style={[styles.badge, { backgroundColor: colors.chipBackground }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>
                  You&apos;re Premium. Thank you for supporting StudyPilot!
                </Text>
              </View>
            )}

            <View style={styles.benefits}>
              <Text style={[styles.benefitTitle, { color: colors.text }]}>You&apos;ll get</Text>
              {[
                'Unlimited AI quiz generation',
                'Exam-mode quizzes (timed, no hints)',
                'Advanced, deeper explanations',
                'AI-generated weekly study plans',
                'Full history sync across devices',
                'Unlimited task tracking in Planner'
              ].map((b) => (
                <Text key={b} style={[styles.benefitItem, { color: colors.muted }]}>
                  • {b}
                </Text>
              ))}
            </View>

            {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

            <View style={styles.plans}>
              <TouchableOpacity
                style={[styles.planCard, { borderColor: colors.primary }]}
                onPress={() => buy('monthly')}
                disabled={purchaseLoading !== null}
              >
                <Text style={[styles.planLabel, { color: colors.primary }]}>Monthly</Text>
                <Text style={[styles.planPrice, { color: colors.text }]}>Premium access</Text>
                {purchaseLoading === 'monthly' && (
                  <ActivityIndicator size="small" color={colors.primary} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.planCard, { borderColor: colors.primary }]}
                onPress={() => buy('yearly')}
                disabled={purchaseLoading !== null}
              >
                <Text style={[styles.planLabel, { color: colors.primary }]}>Yearly</Text>
                <Text style={[styles.planPrice, { color: colors.text }]}>
                  Best value for consistent learners
                </Text>
                {purchaseLoading === 'yearly' && (
                  <ActivityIndicator size="small" color={colors.primary} />
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 24
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 18
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12
  },
  badgeText: {
    fontSize: 13,
    textAlign: 'center'
  },
  benefits: {
    marginBottom: 18
  },
  benefitTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6
  },
  benefitItem: {
    fontSize: 13,
    marginBottom: 2
  },
  plans: {
    gap: 12
  },
  planCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14
  },
  planLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4
  },
  planPrice: {
    fontSize: 14,
    marginBottom: 6
  },
  error: {
    marginBottom: 8,
    fontSize: 13
  }
});



