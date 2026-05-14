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

const API_ENDPOINT = '/api/interview';

const postApi = async <T>(body: any): Promise<T> => {
  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API request failed: ${response.status} ${response.statusText} ${errorText}`);
  }

  return response.json() as Promise<T>;
};

export const generateNextQuestion = async (
  role: string,
  history: { role: 'user' | 'model'; text: string }[]
): Promise<InterviewQuestion> => {
  return postApi<InterviewQuestion>({
    action: 'generateNextQuestion',
    role,
    history,
  });
};

export const evaluateAnswer = async (
  role: string,
  question: string,
  answer: string
): Promise<InterviewEvaluation> => {
  return postApi<InterviewEvaluation>({
    action: 'evaluateAnswer',
    role,
    question,
    answer,
  });
};
