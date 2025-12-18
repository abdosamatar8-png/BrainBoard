import { Quiz, QuizDifficulty } from '../../src/state/quizStore';

export type QuizGenerationInput = {
  topic: string;
  notes?: string;
  subject?: string;
  numQuestions: number;
  difficulty: QuizDifficulty;
  examMode: boolean;
};

export type QuizGenerationOutput = Quiz;

export type ExplanationInput = {
  questionId: string;
  quizId: string;
  userAnswerIndex: number;
  advanced?: boolean;
};

export type ExplanationOutput = {
  simpleExplanation: string;
  advancedExplanation?: string;
};

export type StudyPlanInput = {
  goals: string;
  daysPerWeek: number;
  hoursPerDay: number;
  subjects: string[];
};

export type StudyPlanTask = {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  priority: 'low' | 'medium' | 'high';
  date: string;
};

export type StudyPlanOutput = {
  tasks: StudyPlanTask[];
};

export type ChatMessageRole = 'user' | 'assistant' | 'system';

export type ChatMessage = {
  id: string;
  role: ChatMessageRole;
  content: string;
  createdAt: string;
};

export type ChatInput = {
  messages: ChatMessage[];
  context?: {
    quizId?: string;
    subject?: string;
    domain?: 'general' | 'medical';
  };
};

export type ChatOutput = {
  message: ChatMessage;
};

export interface IAIProvider {
  generateQuiz(input: QuizGenerationInput): Promise<QuizGenerationOutput>;
  explainAnswer(input: ExplanationInput): Promise<ExplanationOutput>;
  generateStudyPlan(input: StudyPlanInput): Promise<StudyPlanOutput>;
  chat(input: ChatInput): Promise<ChatOutput>;
}



