import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StorageKeys } from '../storage/asyncStorage';
import { useSubscriptionStore } from './subscriptionStore';
import { useAuthStore } from './authStore';

type UsageCounters = {
  date: string;
  quizGenerations: number;
  explanations: number;
};

type UsageState = {
  counters: UsageCounters;
  canGenerateQuiz: () => boolean;
  canAskExplanation: () => boolean;
  recordQuizGeneration: () => void;
  recordExplanation: () => void;
};

const FREE_QUIZ_LIMIT_PER_DAY = 5;
const FREE_EXPLANATION_LIMIT_PER_DAY = 10;
const GUEST_QUIZ_LIMIT_PER_DAY = 2;
const GUEST_EXPLANATION_LIMIT_PER_DAY = 3;

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export const useUsageStore = create<UsageState>()(
  persist(
    (set: any, get: any) => ({
      counters: {
        date: today(),
        quizGenerations: 0,
        explanations: 0
      },
      canGenerateQuiz: () => {
        const { counters } = get();
        const sub = useSubscriptionStore.getState();
        const auth = useAuthStore.getState();
        if (sub.isPremium) return true;
        const max =
          auth.isGuest || !auth.user ? GUEST_QUIZ_LIMIT_PER_DAY : FREE_QUIZ_LIMIT_PER_DAY;
        if (counters.date !== today()) {
          return true;
        }
        return counters.quizGenerations < max;
      },
      canAskExplanation: () => {
        const { counters } = get();
        const sub = useSubscriptionStore.getState();
        const auth = useAuthStore.getState();
        if (sub.isPremium) return true;
        const max =
          auth.isGuest || !auth.user
            ? GUEST_EXPLANATION_LIMIT_PER_DAY
            : FREE_EXPLANATION_LIMIT_PER_DAY;
        if (counters.date !== today()) {
          return true;
        }
        return counters.explanations < max;
      },
      recordQuizGeneration: () => {
        set((state: any) => {
          const currentDate = today();
          const base =
            state.counters.date === currentDate
              ? state.counters
              : { date: currentDate, quizGenerations: 0, explanations: 0 };
          return {
            counters: {
              ...base,
              quizGenerations: base.quizGenerations + 1
            }
          };
        });
      },
      recordExplanation: () => {
        set((state: any) => {
          const currentDate = today();
          const base =
            state.counters.date === currentDate
              ? state.counters
              : { date: currentDate, quizGenerations: 0, explanations: 0 };
          return {
            counters: {
              ...base,
              explanations: base.explanations + 1
            }
          };
        });
      }
    }),
    {
      name: StorageKeys.USAGE
    }
  )
);


