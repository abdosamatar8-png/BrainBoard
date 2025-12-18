import { IAIProvider } from './types';
import { HttpAIProvider } from './httpProvider';

let provider: IAIProvider | null = null;

export function getAIProvider(): IAIProvider {
  if (!provider) {
    provider = new HttpAIProvider();
  }
  return provider;
}



