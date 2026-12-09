import { GoogleGenAI, Type } from '@google/genai';
import { AI_CASES, AI_GRADING_SYSTEM_RULES } from '../src/data/aiCases';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { caseId, answer } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (!answer || typeof answer !== 'string' || !answer.trim()) {
    return res.status(400).json({ error: '請先輸入你的分類鑑定報告內容。' });
  }

  if (!apiKey) {
    return res.status(500).json({ error: '伺服器尚未設定 GEMINI_API_KEY 環境變數。' });
  }

  const targetCase = AI_CASES.find((c) => c.id === caseId) || AI_CASES[0];

  try {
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
    if (!text) {
      throw new Error('AI 未回傳文字內容');
    }

    text = text.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
    const parsed = JSON.parse(text);

    return res.json({
      score: Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0))),
      feedback: String(parsed.feedback || ''),
    });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    const status = error?.status === 429 ? 429 : 500;
    return res.status(status).json({
      error: error?.message || '呼叫 Gemini AI 閱卷服務失敗，請稍後再試。',
    });
  }
}
