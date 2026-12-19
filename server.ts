import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '2mb' }));

function resolveApiKey(req: Request): { apiKey: string; source: 'user_key' | 'server_env' | 'none' } {
  const headerKey = req.headers['x-user-gemini-key'];
  if (typeof headerKey === 'string' && headerKey.trim().length > 10) {
    return { apiKey: headerKey.trim(), source: 'user_key' };
  }
  const envKey = process.env.GEMINI_API_KEY;
  if (typeof envKey === 'string' && envKey.trim().length > 10 && envKey !== 'MY_GEMINI_API_KEY') {
    return { apiKey: envKey.trim(), source: 'server_env' };
  }
  return { apiKey: '', source: 'none' };
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('AI_TIMEOUT'));
    }, ms);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function classifyError(err: unknown): { status: number; code: string; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (raw === 'AI_TIMEOUT' || lower.includes('timeout') || lower.includes('aborted')) {
    return { status: 504, code: 'TIMEOUT', message: 'Hết thời gian chờ phản hồi từ Gemini AI.' };
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return { status: 429, code: 'RATE_LIMIT_429', message: 'Vượt quá giới hạn tần suất (429).' };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('overloaded')) {
    return { status: 503, code: 'SERVICE_UNAVAILABLE_503', message: 'Dịch vụ AI tạm thời quá tải (503).' };
  }
  if (
    lower.includes('401') ||
    lower.includes('403') ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('invalid api key')
  ) {
    return { status: 401, code: 'INVALID_KEY', message: 'API key không hợp lệ hoặc không có quyền truy cập.' };
  }
  return { status: 502, code: 'AI_ERROR', message: 'Không thể kết nối tới Gemini AI.' };
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await withTimeout(fn(), 14000);
    } catch (err) {
      lastError = err;
      const classified = classifyError(err);
      // Do not retry auth errors or 429 rate limits immediately
      if (classified.code === 'INVALID_KEY' || classified.code === 'RATE_LIMIT_429') {
        throw err;
      }
      if (attempt < maxRetries) {
        const delayMs = 450 * Math.pow(2, attempt);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
  throw lastError;
}

app.post('/api/ai/test', async (req: Request, res: Response) => {
  const { apiKey, source } = resolveApiKey(req);
  if (!apiKey) {
    res.status(400).json({
      ok: false,
      code: 'NO_API_KEY',
      message: 'Chưa có Gemini API key. Trò chơi vẫn hoạt động bình thường bằng Story Engine.',
    });
    return;
  }

  try {
    const ai = createGeminiClient(apiKey);
    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-helium',
        input: 'Reply with a single word: OK',
        store: false,
        generation_config: { thinking_level: 'minimal' },
      }),
      10000
    );

    const text = interaction.output_text?.trim() || '';
    if (!text) {
      res.status(502).json({ ok: false, code: 'EMPTY_RESPONSE', message: 'AI trả về phản hồi rỗng.' });
      return;
    }

    res.json({
      ok: true,
      source,
      message: source === 'user_key' ? 'Kết nối thành công bằng API key cá nhân.' : 'Kết nối thành công với Gemini AI.',
    });
  } catch (err) {
    const classified = classifyError(err);
    res.status(classified.status).json({
      ok: false,
      code: classified.code,
      message: classified.message,
    });
  }
});

app.post('/api/ai/narrate', async (req: Request, res: Response) => {
  const { apiKey } = resolveApiKey(req);
  if (!apiKey) {
    res.status(200).json({ fallback: true, code: 'NO_API_KEY' });
    return;
  }

  const body = req.body as Record<string, unknown>;
  if (!body || typeof body.playerInput !== 'string' || !body.context) {
    res.status(400).json({ fallback: true, code: 'INVALID_PAYLOAD' });
    return;
  }

  const systemInstruction = `Bạn là người dẫn chuyện và hệ thống mô phỏng thế giới cho game nhập vai "Biên Niên Sử Hogwarts 1991" (năm học 1991–1992).

NGUYÊN TẮC BẮT BUỘC:
1. Ngôn ngữ: 100% tiếng Việt tự nhiên, giàu không khí Gothic Fantasy & Dark Academia, trang nhã.
2. Bảo toàn Canon năm 1991:
   - Nhân vật người chơi là một tân sinh 1991 độc lập, TUYỆT ĐỐI KHÔNG thay thế Harry Potter, Hermione Granger hay Ron Weasley, không biến người chơi thành "Người được chọn".
   - Các nhân vật nguyên tác giữ đúng tính cách, vị thế và giới hạn hiểu biết (NPC KHÔNG biết bí mật của người chơi nếu người chơi chưa từng tiết lộ hoặc NPC chưa chứng kiến).
   - Năm học 1991–1992: Ginny Weasley chưa nhập học (chỉ xuất hiện lúc tiễn tàu ở Sân ga 9¾); Học sinh năm nhất chưa được đến Hogsmeade; Rừng Cấm bị cấm vào tự do.
3. Hành động tự do & Hậu quả thực tế:
   - Không ép mọi hành động tự do phải thành công. NPC có quyền từ chối, nghi ngờ, giận dỗi, hiểu nhầm hoặc phản ứng tiêu cực dựa trên lịch sử quan hệ và tính cách.
4. Tình cảm (Romance) phù hợp lứa tuổi (năm 1991 là học sinh nhỏ tuổi / học đường trong sáng):
   - Tuyệt đối không có nội dung tình dục với nhân vật vị thành niên. Giáo sư/người lớn không bao giờ là đối tượng lãng mạn.
   - Tình cảm phát triển chậm, tự nhiên, không đột ngột khiến NPC yêu người chơi.
5. Trả về đúng định dạng JSON theo schema. Chỉ số delta quan hệ nằm trong [-12, 12], điểm nhà trong [-15, 15].`;

  const responseSchema = {
    type: 'object',
    properties: {
      narrative: {
        type: 'string',
        description: 'Đoạn văn miêu tả diễn biến, hành động và lời thoại bằng tiếng Việt (2-4 đoạn ngắn giàu hình ảnh).',
      },
      speaker: {
        type: 'string',
        description: 'Tên nhân vật đang nói chính (hoặc "Người dẫn chuyện").',
      },
      mood: {
        type: 'string',
        enum: ['neutral', 'happy', 'thoughtful', 'shy', 'angry', 'surprised', 'worried', 'mysterious'],
      },
      actionSucceeded: {
        type: 'boolean',
        description: 'Hành động người chơi thực hiện có thành công hợp lý trong bối cảnh không.',
      },
      relationshipDeltas: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            npcId: { type: 'string' },
            affection: { type: 'integer' },
            trust: { type: 'integer' },
            respect: { type: 'integer' },
            intimacy: { type: 'integer' },
            rivalry: { type: 'integer' },
            hostility: { type: 'integer' },
            admiration: { type: 'integer' },
            attraction: { type: 'integer' },
          },
          required: ['npcId'],
        },
      },
      newMemory: {
        type: 'object',
        properties: {
          npcId: { type: 'string' },
          category: {
            type: 'string',
            enum: ['short_term', 'long_term', 'emotional', 'relationship', 'important_event'],
          },
          summary: { type: 'string' },
          emotionalWeight: { type: 'integer' },
        },
        required: ['npcId', 'category', 'summary'],
      },
      housePointDelta: {
        type: 'integer',
        description: 'Thay đổi điểm nhà (-15 đến 15) chỉ khi có giáo sư chứng kiến hoặc sự kiện học tập.',
      },
      discoveredSecret: {
        type: 'string',
        description: 'Bí mật nhỏ mới khám phá được (nếu có, để trống nếu không).',
      },
      suggestedChoices: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            text: { type: 'string' },
            intent: { type: 'string' },
          },
          required: ['text', 'intent'],
        },
        description: '3 đến 4 lựa chọn tiếp theo mới hoàn toàn, không lặp lại lựa chọn vừa chọn.',
      },
    },
    required: ['narrative', 'speaker', 'mood', 'actionSucceeded', 'suggestedChoices'],
  };

  try {
    const ai = createGeminiClient(apiKey);
    const promptText = JSON.stringify({
      context: body.context,
      playerInput: body.playerInput,
      isFreeAction: Boolean(body.isFreeAction),
    });

    const interaction = await callWithRetry(
      () =>
        ai.interactions.create({
          model: 'gemini-helium',
          input: promptText,
          system_instruction: systemInstruction,
          store: false,
          generation_config: { thinking_level: 'low' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: responseSchema,
          },
        }),
      2
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(200).json({ fallback: true, code: 'EMPTY_RESPONSE' });
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      res.status(200).json({ fallback: true, code: 'BAD_JSON' });
      return;
    }

    res.json({ fallback: false, data: parsed });
  } catch (err) {
    const classified = classifyError(err);
    // Return 200 with fallback flag so frontend smoothly falls back without throwing unhandled network error
    res.status(200).json({
      fallback: true,
      code: classified.code,
      message: classified.message,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Biên Niên Sử Hogwarts 1991 đang chạy trên cổng ${PORT}`);
  });
}

startServer();
