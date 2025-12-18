import { Link, useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useTheme } from '../src/theme/useTheme';
import { useAuthStore } from '../src/state/authStore';

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const setGuest = useAuthStore((s) => s.enterGuestMode);

  const handleGetStarted = () => {
    router.push('/signup');
  };

  const handleGuest = () => {
    setGuest();
    router.replace('/(main)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>StudyPilot</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Your AI-powered quiz-first study companion. Generate focused quizzes, plan your week, and
          stay consistent — even offline.
        </Text>

        <View style={styles.buttons}>
          <TouchableOpacity
            accessibilityRole="button"
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={handleGetStarted}
          >
            <Text style={styles.primaryButtonText}>Create an account</Text>
          </TouchableOpacity>

          <Link
            href="/login"
            style={[styles.secondaryLink, { color: colors.primary }]}
            accessibilityRole="button"
          >
            I already have an account
          </Link>

          <TouchableOpacity
            onPress={handleGuest}
            accessibilityRole="button"
            style={styles.guestButton}
          >
            <Text style={[styles.guestText, { color: colors.muted }]}>Continue as guest</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
    justifyContent: 'space-between'
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 16
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.9
  },
  buttons: {
    gap: 16,
    marginBottom: 24
  },
  primaryButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  secondaryLink: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '500'
  },
  guestButton: {
    paddingVertical: 8
  },
  guestText: {
    textAlign: 'center',
    fontSize: 13
  }
});



