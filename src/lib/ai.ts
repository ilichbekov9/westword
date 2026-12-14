export type TutorMessage = { role: "user" | "assistant"; content: string };

const GEMINI_KEY = "westword-gemini-api-key";
const GROQ_KEY = "westword-groq-api-key";

type RequestOptions = { maxTokens?: number };

function keys() {
  try {
    return {
      gemini: localStorage.getItem(GEMINI_KEY)?.trim() || "",
      groq: localStorage.getItem(GROQ_KEY)?.trim() || "",
    };
  } catch {
    throw new Error("Не удалось прочитать API-ключи из localStorage.");
  }
}

async function responseError(response: Response) {
  const body = await response.text();
  let detail = "";
  try {
    detail = JSON.parse(body)?.error?.message || "";
  } catch {
    detail = body.slice(0, 180);
  }
  return new Error(`AI-провайдер вернул ошибку ${response.status}${detail ? `: ${detail}` : "."}`);
}

async function askGemini(apiKey: string, prompt: string, maxTokens: number) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: maxTokens, temperature: 0.7 },
      }),
    },
  );
  if (!response.ok) {
    if (response.status === 429) throw Object.assign(new Error("Gemini rate limit"), { rateLimited: true });
    throw await responseError(response);
  }
  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim();
  if (!text) throw new Error("Gemini вернул пустой ответ.");
  return text;
}

async function askGroq(apiKey: string, prompt: string, maxTokens: number) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });
  if (!response.ok) throw await responseError(response);
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Groq вернул пустой ответ.");
  return text;
}

export async function askTutor(prompt: string, options: RequestOptions = {}) {
  const { gemini, groq } = keys();
  const maxTokens = options.maxTokens ?? 700;
  if (!gemini && !groq) throw new Error("Добавь API-ключ Gemini или Groq во вкладке «Прогресс».");
  if (!gemini) return askGroq(groq, prompt, maxTokens);
  try {
    return await askGemini(gemini, prompt, maxTokens);
  } catch (error) {
    if (!(error instanceof Error) || !("rateLimited" in error)) throw error;
    if (!groq) throw new Error("Лимит Gemini исчерпан. Добавь ключ Groq во вкладке «Прогресс» для автоматического переключения.");
    return askGroq(groq, prompt, maxTokens);
  }
}

export function tutorPrompt(text: string) {
  return `Ты — доброжелательный репетитор английского для русскоязычного ученика. Кратко объясни значение и грамматику английского фрагмента, добавь естественный русский перевод и один простой пример. Отвечай по-русски.\n\nФрагмент: ${text}`;
}

export const tutorKeys = { gemini: GEMINI_KEY, groq: GROQ_KEY };
