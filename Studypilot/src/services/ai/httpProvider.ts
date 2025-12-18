import { v4 as uuidv4 } from 'uuid';
import { apiClient } from '../apiClient';
import {
  ChatInput,
  ChatOutput,
  ExplanationInput,
  ExplanationOutput,
  IAIProvider,
  QuizGenerationInput,
  QuizGenerationOutput,
  StudyPlanInput,
  StudyPlanOutput
} from './types';

export class HttpAIProvider implements IAIProvider {
  async generateQuiz(input: QuizGenerationInput): Promise<QuizGenerationOutput> {
    const response = await apiClient.post('/ai/generate-quiz', input);
    return response.data as QuizGenerationOutput;
  }

  async explainAnswer(input: ExplanationInput): Promise<ExplanationOutput> {
    const response = await apiClient.post('/ai/explain-answer', input);
    return response.data as ExplanationOutput;
  }

  async generateStudyPlan(input: StudyPlanInput): Promise<StudyPlanOutput> {
    const response = await apiClient.post('/ai/study-plan', input);
    return response.data as StudyPlanOutput;
  }

  async chat(input: ChatInput): Promise<ChatOutput> {
    const response = await apiClient.post('/ai/chat', {
      ...input,
      // Ensure there is a system message conditioning behavior
      systemPrompt:
        'You are StudyPilot, an AI study coach. Prioritize clear, stepwise explanations and active recall. ' +
        'You support general education and medical studies. Prefer quizzes and concrete examples over long lectures.'
    });
    const data = response.data as { content: string };
    return {
      message: {
        id: uuidv4(),
        role: 'assistant',
        content: data.content,
        createdAt: new Date().toISOString()
      }
    };
  }
}



