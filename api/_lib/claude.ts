import Anthropic from '@anthropic-ai/sdk';

let cachedClient: Anthropic | null = null;

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY.trim().length > 0);
}

export function getAnthropicClient(): Anthropic {
  if (!hasApiKey()) {
    throw new Error('MISSING_API_KEY');
  }
  if (!cachedClient) {
    cachedClient = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
  return cachedClient;
}

export function getModelName(): string {
  const envModel = process.env.MODEL?.trim();
  return envModel && envModel.length > 0 ? envModel : 'claude-opus-5-5';
}

export function getDailyLimit(defaultLimit: number): number {
  const raw = Number(process.env.DAILY_LIMIT);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : defaultLimit;
}
