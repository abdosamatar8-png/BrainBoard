import { useRouter, useSegments } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '../state/authStore';
import { useTheme } from '../theme/useTheme';

type Props = {
  children: React.ReactNode;
};

export const AuthBootstrap: React.FC<Props> = ({ children }) => {
  const { colors } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const [initializing, setInitializing] = useState(true);
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const isAuthenticated = useAuthStore((s) => !!s.user);
  const isGuest = useAuthStore((s) => s.isGuest);

  useEffect(() => {
    const run = async () => {
      await bootstrap();
      setInitializing(false);
    };
    void run();
  }, [bootstrap]);

  useEffect(() => {
    if (initializing) return;
    const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup' || segments[0] === 'onboarding';

    if (!isAuthenticated && !isGuest && !inAuthGroup) {
      router.replace('/onboarding');
      return;
    }
    if ((isAuthenticated || isGuest) && inAuthGroup) {
      router.replace('/(main)');
    }
  }, [initializing, isAuthenticated, isGuest, segments, router]);

  if (initializing) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <>{children}</>;
};



