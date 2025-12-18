import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '../services/apiClient';
import { StorageKeys } from '../storage/asyncStorage';

export type AuthUser = {
  id: string;
  email: string;
};

type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  isGuest: boolean;
  login: (input: { email: string; password: string }) => Promise<void>;
  signup: (input: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  enterGuestMode: () => void;
  upgradeGuest: (input: { email: string; password: string }) => Promise<void>;
  bootstrap: () => Promise<void>;
};

type PersistState = {
  user: AuthUser | null;
  isGuest: boolean;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isGuest: false,
      login: async ({ email, password }) => {
        const response = await apiClient.post('/auth/login', { email, password });
        const { user, accessToken } = response.data as { user: AuthUser; accessToken: string };
        await SecureStore.setItemAsync(StorageKeys.AUTH, accessToken);
        set({ user, accessToken, isGuest: false });
      },
      signup: async ({ email, password }) => {
        const response = await apiClient.post('/auth/signup', { email, password });
        const { user, accessToken } = response.data as { user: AuthUser; accessToken: string };
        await SecureStore.setItemAsync(StorageKeys.AUTH, accessToken);
        set({ user, accessToken, isGuest: false });
      },
      logout: async () => {
        try {
          const token = get().accessToken;
          if (token) {
            await apiClient.post(
              '/auth/logout',
              {},
              {
                headers: { Authorization: `Bearer ${token}` }
              }
            );
          }
        } catch {
          // ignore network errors on logout
        }
        await SecureStore.deleteItemAsync(StorageKeys.AUTH);
        set({ user: null, accessToken: null, isGuest: false });
      },
      enterGuestMode: () => {
        set({ user: null, accessToken: null, isGuest: true });
      },
      upgradeGuest: async ({ email, password }) => {
        const response = await apiClient.post('/auth/upgrade-from-guest', {
          email,
          password
        });
        const { user, accessToken } = response.data as { user: AuthUser; accessToken: string };
        await SecureStore.setItemAsync(StorageKeys.AUTH, accessToken);
        set({ user, accessToken, isGuest: false });
      },
      bootstrap: async () => {
        const token = await SecureStore.getItemAsync(StorageKeys.AUTH);
        if (!token) return;
        try {
          const response = await apiClient.get('/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          });
          const user = response.data as AuthUser;
          set({ user, accessToken: token, isGuest: false });
        } catch {
          await SecureStore.deleteItemAsync(StorageKeys.AUTH);
          set({ user: null, accessToken: null, isGuest: false });
        }
      }
    }),
    {
      name: StorageKeys.AUTH,
      partialize: (state): PersistState => ({
        user: state.user,
        isGuest: state.isGuest
      })
    }
  )
);



