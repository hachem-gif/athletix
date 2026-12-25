import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Initialize shared server-side Gemini client using the modern @google/genai SDK
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeString(value: unknown, maxLen = 1200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function getLangName(code: unknown): string {
  if (code === 'en') return 'English';
  if (code === 'fr') return 'French';
  return 'Arabic';
}

function formatContextBlock(ctx: unknown): string {
  if (!ctx || typeof ctx !== 'object') return 'No athlete context provided.';
  const c = ctx as Record<string, unknown>;
  const safe = {
    name: sanitizeString(c.name, 80),
    age: Number(c.age) || 0,
    weightKg: Number(c.weightKg) || 0,
    heightCm: Number(c.heightCm) || 0,
    goal: sanitizeString(c.goal, 40),
    experience: sanitizeString(c.experience, 30),
    totalRuns: Number(c.totalRuns) || 0,
    longestRunKm: Number(c.longestRunKm) || 0,
    recentAvgPace: sanitizeString(c.recentAvgPace, 20),
    weeklyKm: Number(c.weeklyKm) || 0,
    completedGymWorkouts: Number(c.completedGymWorkouts) || 0,
    readinessScore: Number(c.readinessScore) || 0,
    level: Number(c.level) || 1,
    streakDays: Number(c.streakDays) || 0,
    nutritionMode: sanitizeString(c.nutritionMode, 20),
  };
  return JSON.stringify(safe);
}

function handleApiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  if (message === 'MISSING_GEMINI_API_KEY') {
    return res.status(503).json({
      error: 'AI Coach service is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      code: 'MISSING_API_KEY',
    });
  }
  if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
    return res.status(429).json({
      error: 'AI service quota temporarily reached. Please try again shortly.',
      code: 'QUOTA_EXCEEDED',
    });
  }
  if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
    return res.status(403).json({
      error: 'Unable to authenticate with the AI service. Check GEMINI_API_KEY in Settings > Secrets.',
      code: 'AUTH_ERROR',
    });
  }
  console.error('[ATHLETIX API Error]', message);
  return res.status(500).json({
    error: 'The AI Coach could not complete your request. Please try again.',
    code: 'INTERNAL_ERROR',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Basic security headers appropriate for iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. AI Personal Trainer Chat
  app.post('/api/coach/chat', async (req, res) => {
    try {
      const message = sanitizeString(req.body?.message, 1500);
      if (!message) {
        return res.status(400).json({ error: 'Message is required.' });
      }
      const langName = getLangName(req.body?.language);
      const contextBlock = formatContextBlock(req.body?.context);

      const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
      const historyLines = historyRaw
        .map((h: unknown) => {
          if (!h || typeof h !== 'object') return '';
          const role = (h as Record<string, unknown>).role === 'assistant' ? 'Coach' : 'Athlete';
          const text = sanitizeString((h as Record<string, unknown>).text, 600);
          return text ? `${role}: ${text}` : '';
        })
        .filter(Boolean)
        .join('\n');

      const ai = getGeminiClient();
      const systemInstruction = `You are ATHLETIX AI Personal Trainer — an elite, supportive, evidence-based running coach, strength trainer, and sports nutrition advisor.
Always respond strictly in ${langName}.
Keep answers practical, concise, well-structured with short paragraphs or bullet points, and directly tailored to the athlete's real metrics below.
Never diagnose medical injuries; recommend consulting a doctor/physio for persistent sharp pain.
Never invent fake logged workouts that aren't in the athlete data.
Athlete Metrics JSON: ${contextBlock}`;

      const prompt = historyLines
        ? `Recent conversation:\n${historyLines}\n\nAthlete question: ${message}`
        : message;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Empty response from AI Coach.' });
      }
      return res.json({ reply });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // 2. AI Performance Analysis (structured JSON)
  app.post('/api/coach/analyze', async (req, res) => {
    try {
      const langName = getLangName(req.body?.language);
      const contextBlock = formatContextBlock(req.body?.context);
      const ai = getGeminiClient();

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Analyze this athlete's current training data and return a practical coaching evaluation in ${langName}: ${contextBlock}`,
        system_instruction: `You are ATHLETIX Performance Analyst. Return ONLY valid JSON matching the requested schema. All text fields must be written in ${langName}. Be realistic, encouraging, and specific to their actual distance, pace, consistency, and goals.`,
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              strengths: { type: 'array', items: { type: 'string' } },
              improvements: { type: 'array', items: { type: 'string' } },
              recoveryTips: { type: 'array', items: { type: 'string' } },
              weeklyFocus: { type: 'string' },
              motivation: { type: 'string' },
            },
            required: ['summary', 'strengths', 'improvements', 'recoveryTips', 'weeklyFocus', 'motivation'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        return res.status(502).json({ error: 'Empty analysis from AI Coach.' });
      }
      const analysis = JSON.parse(rawJson);
      return res.json({ analysis });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  // 3. AI Personalized Workout Plan Generator (structured JSON)
  app.post('/api/coach/plan', async (req, res) => {
    try {
      const langName = getLangName(req.body?.language);
      const focusGoal = sanitizeString(req.body?.focusGoal, 160) || 'balanced strength and 10K endurance';
      const durationMin = Math.max(20, Math.min(90, Number(req.body?.durationMin) || 40));
      const contextBlock = formatContextBlock(req.body?.context);

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Create a single high-impact ${durationMin}-minute workout routine tailored to goal "${focusGoal}" for this athlete: ${contextBlock}. Pick exerciseIds strictly from this allowed list: ex-db-bench, ex-pushup, ex-bb-row, ex-pullup, ex-ohp, ex-lat-raise, ex-bicep-curl, ex-tricep-dip, ex-squat, ex-lunge, ex-plank, ex-mountain, ex-rdl, ex-hip-thrust, ex-incline-press, ex-face-pull.`,
        system_instruction: `You are ATHLETIX AI Coach. Return ONLY valid JSON matching the schema. Write title, subtitle, and coachingNote strictly in ${langName}. Include 4 to 6 exercises using only the allowed exerciseIds.`,
        store: false,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              subtitle: { type: 'string' },
              category: { type: 'string', enum: ['muscle', 'fat_loss', 'full_body'] },
              durationMin: { type: 'number' },
              estimatedCalories: { type: 'number' },
              coachingNote: { type: 'string' },
              exercises: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    exerciseId: { type: 'string' },
                    sets: { type: 'number' },
                    reps: { type: 'string' },
                    restSec: { type: 'number' },
                  },
                  required: ['exerciseId', 'sets', 'reps', 'restSec'],
                },
              },
            },
            required: ['title', 'subtitle', 'category', 'durationMin', 'estimatedCalories', 'coachingNote', 'exercises'],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        return res.status(502).json({ error: 'Empty plan from AI Coach.' });
      }
      const plan = JSON.parse(rawJson);
      return res.json({ plan });
    } catch (err) {
      return handleApiError(res, err);
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATHLETIX server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
