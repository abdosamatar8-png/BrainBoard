import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useTheme } from '../src/theme/useTheme';
import { useAuthStore } from '../src/state/authStore';

export default function SignupScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const signup = useAuthStore((s) => s.signup);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await signup({ email, password });
      router.replace('/(main)');
    } catch (e: any) {
      setError(e?.message ?? 'Unable to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Create your StudyPilot account</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Sync quizzes, study plans, and subscriptions across devices.
        </Text>

        <View style={styles.form}>
          <Text style={[styles.label, { color: colors.muted }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="you@example.com"
            placeholderTextColor={colors.placeholder}
            style={[styles.input, { borderColor: colors.border, color: colors.text }]}
          />

          <Text style={[styles.label, { color: colors.muted }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            placeholder="Minimum 8 characters"
            placeholderTextColor={colors.placeholder}
            style={[styles.input, { borderColor: colors.border, color: colors.text }]}
          />

          {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

          <TouchableOpacity
            onPress={onSubmit}
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>Sign up</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/login')} style={styles.linkButton}>
            <Text style={[styles.linkText, { color: colors.primary }]}>
              Already have an account? Sign in
            </Text>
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
    paddingVertical: 32
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 24
  },
  form: {
    gap: 12,
    marginTop: 16
  },
  label: {
    fontSize: 13,
    fontWeight: '500'
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15
  },
  primaryButton: {
    marginTop: 16,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  linkButton: {
    marginTop: 12
  },
  linkText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500'
  },
  error: {
    marginTop: 4,
    fontSize: 13
  }
});



