import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StorageKeys } from '../storage/asyncStorage';

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  simpleExplanation: string;
  advancedExplanation?: string;
};

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export type Quiz = {
  id: string;
  title: string;
  createdAt: string;
  topic: string;
  numQuestions: number;
  difficulty: QuizDifficulty;
  examMode: boolean;
  questions: QuizQuestion[];
};

export type QuizAnswer = {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
};

export type QuizSession = {
  quizId: string;
  startedAt: string;
  completedAt?: string;
  answers: QuizAnswer[];
};

type QuizState = {
  quizzes: Quiz[];
  sessions: QuizSession[];
  addQuiz: (quiz: Quiz) => void;
  addSession: (session: QuizSession) => void;
  updateSession: (session: QuizSession) => void;
  getQuizById: (id: string) => Quiz | undefined;
  getSessionsForQuiz: (quizId: string) => QuizSession[];
};

type PersistState = Pick<QuizState, 'quizzes' | 'sessions'>;

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      quizzes: [],
      sessions: [],
      addQuiz: (quiz) => {
        set((state) => ({
          quizzes: [quiz, ...state.quizzes.filter((q) => q.id !== quiz.id)]
        }));
      },
      addSession: (session) => {
        set((state) => ({
          sessions: [session, ...state.sessions.filter((s) => s.quizId !== session.quizId)]
        }));
      },
      updateSession: (session) => {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.quizId === session.quizId ? { ...s, ...session } : s
          )
        }));
      },
      getQuizById: (id) => get().quizzes.find((q) => q.id === id),
      getSessionsForQuiz: (quizId) => get().sessions.filter((s) => s.quizId === quizId)
    }),
    {
      name: StorageKeys.QUIZZES,
      partialize: (state): PersistState => ({
        quizzes: state.quizzes,
        sessions: state.sessions
      })
    }
  )
);



