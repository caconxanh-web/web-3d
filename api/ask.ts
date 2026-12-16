import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { getAnthropicClient, getModelName, hasApiKey } from './_lib/claude';
import { buildAskSystemPrompt } from './_lib/prompts';
import { checkRateLimit, getClientIp } from './_lib/rate-limit';

const AskBodySchema = z.object({
  cell: z.enum(['vi-khuan', 'dong-vat', 'thuc-vat', 'nam-dam']),
  selectedKey: z.string().max(40).nullable().optional(),
  question: z.string().trim().min(1).max(500),
});

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Phương thức không được hỗ trợ.' });
    return;
  }

  const ip = getClientIp(req.headers);
  const limit = checkRateLimit(ip, 'ask', 60);
  if (!limit.allowed) {
    sendJson(res, 429, { error: 'AI đang bận, thử lại sau.' });
    return;
  }

  let parsedBody: z.infer<typeof AskBodySchema>;
  try {
    const raw = await readBody(req);
    const result = AskBodySchema.safeParse(raw);
    if (!result.success) {
      sendJson(res, 400, { error: 'Câu hỏi không hợp lệ (tối đa 500 ký tự).' });
      return;
    }
    parsedBody = result.data;
  } catch {
    sendJson(res, 400, { error: 'Dữ liệu gửi lên không đúng định dạng.' });
    return;
  }

  if (!hasApiKey()) {
    sendJson(res, 503, {
      error: 'Máy chủ chưa cấu hình khoá ANTHROPIC_API_KEY trong biến môi trường.',
    });
    return;
  }

  try {
    const client = getAnthropicClient();
    const systemPrompt = buildAskSystemPrompt(parsedBody.cell, parsedBody.selectedKey);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    const stream = client.messages.stream({
      model: getModelName(),
      max_tokens: 350,
      system: systemPrompt,
      messages: [{ role: 'user', content: parsedBody.question }],
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }

    const finalMsg = await stream.finalMessage();
    if (finalMsg.stop_reason === 'refusal') {
      res.write(`data: ${JSON.stringify({ error: 'Chưa trả lời được câu này.' })}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('[api/ask] error:', err instanceof Error ? err.name : 'unknown');
    if (!res.headersSent) {
      const status =
        typeof err === 'object' && err !== null && 'status' in err && Number(err.status) === 429
          ? 429
          : 500;
      sendJson(res, status, {
        error: status === 429 ? 'AI đang bận, thử lại sau.' : 'Chưa hỏi được trợ lý lúc này.',
      });
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Chưa hỏi được trợ lý lúc này.' })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    }
  }
}
