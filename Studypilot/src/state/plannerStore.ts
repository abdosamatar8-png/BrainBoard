import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StorageKeys } from '../storage/asyncStorage';

export type StudyPriority = 'low' | 'medium' | 'high';

export type StudyTask = {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  priority: StudyPriority;
  date: string; // YYYY-MM-DD
  completed: boolean;
};

export type PlannerState = {
  tasks: StudyTask[];
  addTask: (task: StudyTask) => void;
  toggleTask: (id: string) => void;
  todayTasks: StudyTask[];
  tasksForDate: (date: string) => StudyTask[];
  streak: number;
  recomputeStreak: () => void;
};

type PersistState = Pick<PlannerState, 'tasks' | 'streak'>;

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export const usePlannerStore = create<PlannerState>()(
  persist(
    (set, get) => ({
      tasks: [],
      streak: 0,
      addTask: (task) => {
        set((state) => ({
          tasks: [task, ...state.tasks]
        }));
        get().recomputeStreak();
      },
      toggleTask: (id) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          )
        }));
        get().recomputeStreak();
      },
      todayTasks: [],
      tasksForDate: (date) => get().tasks.filter((t) => t.date === date),
      recomputeStreak: () => {
        const { tasks } = get();
        let streak = 0;
        let current = new Date(getTodayISO());
        while (true) {
          const dateStr = current.toISOString().slice(0, 10);
          const completedToday = tasks.some((t) => t.date === dateStr && t.completed);
          if (!completedToday) break;
          streak += 1;
          current.setDate(current.getDate() - 1);
        }
        set({ streak });
      }
    }),
    {
      name: StorageKeys.PLANNER,
      partialize: (state): PersistState => ({
        tasks: state.tasks,
        streak: state.streak
      })
    }
  )
);

// derived selector for todayTasks
export function useTodayTasks() {
  const today = getTodayISO();
  return usePlannerStore((s) => s.tasks.filter((t) => t.date === today));
}



