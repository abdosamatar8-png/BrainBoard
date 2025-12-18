import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../src/theme/useTheme';
import { useAuthStore } from '../../src/state/authStore';
import { useSubscriptionStore } from '../../src/state/subscriptionStore';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { colors, mode, setMode } = useTheme();
  const { user, isGuest, logout } = useAuthStore();
  const { isPremium } = useSubscriptionStore();
  const router = useRouter();

  const toggleTheme = () => {
    setMode(mode === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/onboarding');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Profile & Settings</Text>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.label, { color: colors.muted }]}>Account</Text>
          <Text style={[styles.value, { color: colors.text }]}>
            {user?.email ?? (isGuest ? 'Guest mode' : 'Not signed in')}
          </Text>
          <Text style={[styles.meta, { color: colors.muted }]}>
            {isPremium ? 'Premium' : 'Free'} plan
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.label, { color: colors.muted }]}>Appearance</Text>
          <TouchableOpacity onPress={toggleTheme} style={styles.rowButton}>
            <Text style={[styles.value, { color: colors.text }]}>
              {mode === 'dark' ? 'Dark mode' : 'Light mode'}
            </Text>
          </TouchableOpacity>
        </View>

        {!isPremium && (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card }]}
            onPress={() => router.push('/(main)/subscription')}
          >
            <Text style={[styles.label, { color: colors.muted }]}>Upgrade</Text>
            <Text style={[styles.value, { color: colors.primary }]}>
              Go Premium for unlimited AI support
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.logoutButton, { borderColor: colors.border }]}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutText, { color: colors.error }]}>Sign out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    gap: 12
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6
  },
  card: {
    borderRadius: 16,
    padding: 14
  },
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4
  },
  value: {
    fontSize: 15,
    fontWeight: '600'
  },
  meta: {
    fontSize: 13,
    marginTop: 2
  },
  rowButton: {
    paddingVertical: 4
  },
  logoutButton: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center'
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600'
  }
});



