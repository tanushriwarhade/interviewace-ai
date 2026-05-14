import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTIONS = `You are a highly experienced technical interviewer. 
Your goal is to conduct a professional, deep-dive interview for a specific role provided by the user.

Rules:
1. Ask one challenging technical question at a time.
2. After the user answers, evaluate their response meticulously.
3. Provide a score (0-100), identify specific strengths and weaknesses, and give a "gold standard" improved answer.
4. Keep the tone professional but encouraging.
5. If the user's answer is very brief, ask for more detail before concluding the question.
6. Adapt follow-up questions based on their previous answers to probe their depth of knowledge.`;

const parseJSON = async (req: any): Promise<any> => {
  if (req.body) {
    return req.body;
  }

  const chunks: Uint8Array[] = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString();
  return raw ? JSON.parse(raw) : {};
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = req.body || (await parseJSON(req));
  const { action, role, history, question, answer } = body;

  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
    return;
  }

  if (!role) {
    res.status(400).json({ error: 'Missing role' });
    return;
  }

  try {
    if (action === 'generateNextQuestion') {
      const prompt = (history?.length ?? 0) === 0
        ? `Start a technical interview for the role: ${role}. Ask the first question.`
        : `Based on our previous conversation, ask the next relevant technical question for a ${role} position.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: (history || []).map((h: any) => ({ role: h.role, parts: [{ text: h.text }] })).concat({ role: 'user', parts: [{ text: prompt }] }),
        config: {
          systemInstruction: SYSTEM_INSTRUCTIONS,
          temperature: 0.7,
        },
      });

      res.status(200).json({ question: response.text || 'Could you tell me more about your experience with this role?' });
      return;
    }

    if (action === 'evaluateAnswer') {
      if (!question || !answer) {
        res.status(400).json({ error: 'Missing question or answer' });
        return;
      }

      const prompt = `Role: ${role}\nQuestion: ${question}\nUser Answer: ${answer}\n\nPlease evaluate this answer strictly and provide feedback in JSON format.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTIONS,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER, description: 'Score from 0 to 100' },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'List of what they did well' },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'List of what was missing or incorrect' },
              improvedAnswer: { type: Type.STRING, description: 'A high-quality, comprehensive version of the answer' },
              feedback: { type: Type.STRING, description: 'Summary feedback and transition to the next step' },
            },
            required: ['score', 'strengths', 'weaknesses', 'improvedAnswer', 'feedback'],
          },
        },
      });

      res.status(200).json(JSON.parse(response.text || '{}'));
      return;
    }

    res.status(400).json({ error: 'Invalid action' });
  } catch (error: any) {
    console.error('Interview API error:', error);
    res.status(500).json({ error: error?.message || 'Internal server error' });
  }
}
