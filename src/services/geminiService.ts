import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface InterviewEvaluation {
  score: number;
  strengths: string[];
  weaknesses: string[];
  improvedAnswer: string;
  feedback: string;
}

export interface InterviewQuestion {
  question: string;
  context?: string;
}

const SYSTEM_INSTRUCTIONS = `You are a highly experienced technical interviewer. 
Your goal is to conduct a professional, deep-dive interview for a specific role provided by the user.

Rules:
1. Ask one challenging technical question at a time.
2. After the user answers, evaluate their response meticulously.
3. Provide a score (0-100), identify specific strengths and weaknesses, and give a "gold standard" improved answer.
4. Keep the tone professional but encouraging.
5. If the user's answer is very brief, ask for more detail before concluding the question.
6. Adapt follow-up questions based on their previous answers to probe their depth of knowledge.`;

export const generateNextQuestion = async (
  role: string,
  history: { role: 'user' | 'model'; text: string }[]
): Promise<InterviewQuestion> => {
  const prompt = history.length === 0 
    ? `Start a technical interview for the role: ${role}. Ask the first question.`
    : `Based on our previous conversation, ask the next relevant technical question for a ${role} position.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: history.map(h => ({ role: h.role, parts: [{ text: h.text }] })).concat({ role: 'user', parts: [{ text: prompt }] }),
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS,
      temperature: 0.7,
    },
  });

  return {
    question: response.text || "Could you tell me more about your experience with this role?",
  };
};

export const evaluateAnswer = async (
  role: string,
  question: string,
  answer: string
): Promise<InterviewEvaluation> => {
  const prompt = `Role: ${role}\nQuestion: ${question}\nUser Answer: ${answer}\n\nPlease evaluate this answer strictly and provide feedback in JSON format.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTIONS,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER, description: "Score from 0 to 100" },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of what they did well" },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of what was missing or incorrect" },
          improvedAnswer: { type: Type.STRING, description: "A high-quality, comprehensive version of the answer" },
          feedback: { type: Type.STRING, description: "Summary feedback and transition to the next step" },
        },
        required: ["score", "strengths", "weaknesses", "improvedAnswer", "feedback"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
};
