import type { CellId } from '../content';
import { DrawingResultSchema, type DrawingResult } from './drawing-schema';

export interface AskAIOptions {
  cell: CellId;
  selectedKey: string | null;
  question: string;
  onText: (accumulated: string) => void;
  signal?: AbortSignal;
}

export async function askAIStream(options: AskAIOptions): Promise<string> {
  const res = await fetch('/api/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cell: options.cell,
      selectedKey: options.selectedKey,
      question: options.question,
    }),
    signal: options.signal,
  });

  if (!res.ok) {
    let msg = res.status === 429 ? 'AI đang bận, thử lại sau.' : 'Chưa hỏi được trợ lý lúc này.';
    try {
      const errJson = (await res.json()) as { error?: string };
      if (errJson.error) msg = errJson.error;
    } catch {
      // keep default message
    }
    throw new Error(msg);
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (!res.body || !contentType.includes('text/event-stream')) {
    const text = await res.text();
    options.onText(text);
    return text;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const data = trimmed.slice(5).trim();
      if (data === '[DONE]') {
        return fullText;
      }
      try {
        const parsed = JSON.parse(data) as { text?: string; error?: string };
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        if (typeof parsed.text === 'string') {
          fullText += parsed.text;
          options.onText(fullText);
        }
      } catch (err) {
        if (err instanceof Error && err.message !== 'Unexpected end of JSON input') {
          throw err;
        }
      }
    }
  }

  return fullText;
}

export async function analyzeDrawingImage(imageBase64: string): Promise<DrawingResult> {
  const res = await fetch('/api/analyze-drawing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64,
      mediaType: 'image/jpeg',
    }),
  });

  if (!res.ok) {
    let msg =
      res.status === 429
        ? 'AI đang bận, thử lại sau.'
        : 'Chưa phân tích được, thử ảnh rõ hơn.';
    try {
      const errJson = (await res.json()) as { error?: string };
      if (errJson.error) msg = errJson.error;
    } catch {
      // keep default message
    }
    throw new Error(msg);
  }

  const json: unknown = await res.json();
  const parsed = DrawingResultSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error('Chưa phân tích được, thử ảnh rõ hơn.');
  }
  return parsed.data;
}
