import AsyncStorage from '@react-native-async-storage/async-storage';

export async function setItem<T>(key: string, value: T): Promise<void> {
  const json = JSON.stringify(value);
  await AsyncStorage.setItem(key, json);
}

export async function getItem<T>(key: string): Promise<T | null> {
  const json = await AsyncStorage.getItem(key);
  if (!json) return null;
  return JSON.parse(json) as T;
}

export async function removeItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}

export const StorageKeys = {
  AUTH: 'studypilot_auth',
  QUIZZES: 'studypilot_quizzes',
  PLANNER: 'studypilot_planner',
  USAGE: 'studypilot_usage',
  SUBSCRIPTION: 'studypilot_subscription'
} as const;



