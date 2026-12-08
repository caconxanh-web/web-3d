import type { IncomingMessage, ServerResponse } from 'node:http';
import { z } from 'zod';
import { DrawingResultSchema } from '../src/ai/drawing-schema';
import { getAnthropicClient, getDailyLimit, getModelName, hasApiKey } from './_lib/claude';
import { buildDrawingAnalysisPrompt } from './_lib/prompts';
import { checkRateLimit, getClientIp } from './_lib/rate-limit';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const AnalyzeBodySchema = z.object({
  imageBase64: z.string().min(100),
  mediaType: z.enum(['image/jpeg', 'image/png', 'image/webp']).default('image/jpeg'),
});

const DRAWING_RESULT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['loai', 'hinh_dang', 'huong', 'bo_phan', 'thieu', 'sai', 'tot', 'gop_y'],
  properties: {
    loai: { type: 'string', enum: ['vi_khuan', 'dong_vat', 'thuc_vat', 'khac'] },
    hinh_dang: { type: 'string', enum: ['que', 'tron', 'bau_duc', 'goc_canh', 'khac'] },
    huong: { type: 'number' },
    bo_phan: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['key', 'vi_tri', 'kich_thuoc', 'hs_ghi', 'chu_thich_dung'],
        properties: {
          key: { type: 'string' },
          vi_tri: {
            type: 'object',
            additionalProperties: false,
            required: ['x', 'y'],
            properties: {
              x: { type: 'number' },
              y: { type: 'number' },
            },
          },
          kich_thuoc: { type: 'number' },
          hs_ghi: { type: 'string' },
          chu_thich_dung: { type: 'boolean' },
        },
      },
    },
    thieu: { type: 'array', items: { type: 'string' } },
    sai: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['key', 'ly_do'],
        properties: {
          key: { type: 'string' },
          ly_do: { type: 'string' },
        },
      },
    },
    tot: { type: 'array', items: { type: 'string' } },
    gop_y: { type: 'array', items: { type: 'string' } },
  },
} as const;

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
  const limit = checkRateLimit(ip, 'analyze-drawing', getDailyLimit(30));
  if (!limit.allowed) {
    sendJson(res, 429, { error: 'AI đang bận, thử lại sau.' });
    return;
  }

  let parsedBody: z.infer<typeof AnalyzeBodySchema>;
  try {
    const raw = await readBody(req);
    const result = AnalyzeBodySchema.safeParse(raw);
    if (!result.success) {
      sendJson(res, 400, { error: 'Ảnh gửi lên không hợp lệ.' });
      return;
    }
    parsedBody = result.data;
  } catch {
    sendJson(res, 400, { error: 'Không đọc được dữ liệu ảnh gửi lên.' });
    return;
  }

  const approxBytes = Math.floor((parsedBody.imageBase64.length * 3) / 4);
  if (approxBytes > MAX_IMAGE_BYTES) {
    sendJson(res, 413, { error: 'Ảnh quá lớn (tối đa 5 MB). Hãy thử ảnh nhỏ hơn.' });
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
    const prompt = buildDrawingAnalysisPrompt();

    const response = await client.messages.create({
      model: getModelName(),
      max_tokens: 4000,
      output_config: {
        format: {
          type: 'json_schema',
          schema: DRAWING_RESULT_JSON_SCHEMA,
        },
      },
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: parsedBody.mediaType,
                data: parsedBody.imageBase64,
              },
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
        },
      ],
    });

    if (response.stop_reason === 'refusal') {
      sendJson(res, 422, { error: 'Chưa phân tích được bản vẽ này, thử ảnh rõ hơn.' });
      return;
    }

    const textBlock = response.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      sendJson(res, 422, { error: 'Chưa phân tích được, thử ảnh rõ hơn.' });
      return;
    }

    const rawJson: unknown = JSON.parse(textBlock.text);
    const validated = DrawingResultSchema.safeParse(rawJson);
    if (!validated.success) {
      sendJson(res, 422, { error: 'Chưa phân tích được, thử ảnh rõ hơn.' });
      return;
    }

    sendJson(res, 200, validated.data);
  } catch (err) {
    console.error('[api/analyze-drawing] error:', err instanceof Error ? err.name : 'unknown');
    const status =
      typeof err === 'object' && err !== null && 'status' in err && Number(err.status) === 429
        ? 429
        : 500;
    sendJson(res, status, {
      error: status === 429 ? 'AI đang bận, thử lại sau.' : 'Chưa phân tích được, thử ảnh rõ hơn.',
    });
  }
}
