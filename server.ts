import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { AI_CASES, AI_GRADING_SYSTEM_RULES } from './src/data/aiCases';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  app.post('/api/grade', async (req, res) => {
    try {
      const { caseId, answer } = req.body || {};
      const apiKey = process.env.GEMINI_API_KEY;
      const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

      if (!answer || typeof answer !== 'string' || !answer.trim()) {
        return res.status(400).json({ error: '請先輸入你的分類鑑定報告內容。' });
      }

      if (!apiKey) {
        return res.status(500).json({ error: '本機尚未設定 GEMINI_API_KEY 環境變數（部署至 Vercel 時請於環境變數設定）。' });
      }

      const targetCase = AI_CASES.find((c) => c.id === caseId) || AI_CASES[0];
      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
${AI_GRADING_SYSTEM_RULES}

【本次題組】${targetCase.title}
【題目要求】${targetCase.promptQuestion}
【標準答案】${targetCase.standardAnswer}

【學生回答】
"""
${answer.trim()}
"""
      `.trim();

      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              feedback: { type: Type.STRING },
            },
            required: ['score', 'feedback'],
          },
        },
      });

      let text = response.text;
      if (!text) throw new Error('No response text from Gemini');
      text = text.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
      const parsed = JSON.parse(text);

      res.json({
        score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
        feedback: String(parsed.feedback || ''),
      });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      const status = error?.status === 429 ? 429 : 500;
      res.status(status).json({ error: error?.message || '呼叫 Gemini API 失敗' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    app.use(express.static(path.join(process.cwd(), 'public')));
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BioClassification server running on http://localhost:${PORT}`);
  });
}

startServer();
