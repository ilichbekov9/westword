export type SpeechLevel = "A1" | "A2" | "B1" | "B2";

const RATE_KEY = "westword-speech-rate";
let generation = 0;

export function getSpeechRate() {
  if (typeof window === "undefined") return 1;
  try {
    return localStorage.getItem(RATE_KEY) === "0.75" ? 0.75 : 1;
  } catch {
    return 1;
  }
}

export function setSpeechRate(rate: number) {
  try {
    localStorage.setItem(RATE_KEY, rate === 0.75 ? "0.75" : "1");
  } catch {
    // Speech remains available when browser storage is disabled.
  }
}

function chooseEnglishVoice() {
  const voices = window.speechSynthesis.getVoices().filter(voice => /^en[-_](US|GB)\b/i.test(voice.lang));
  return voices.find(voice => voice.default) ||
    voices.find(voice => /^en[-_]US\b/i.test(voice.lang)) ||
    voices.find(voice => /^en[-_]GB\b/i.test(voice.lang));
}

function enqueue(text: string, rate: number, token: number, onEnd?: () => void, onError?: () => void) {
  if (token !== generation || !text.trim()) {
    onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = chooseEnglishVoice();
  utterance.lang = voice?.lang || "en-US";
  if (voice) utterance.voice = voice;
  utterance.rate = rate;
  utterance.onend = () => {
    if (token === generation) onEnd?.();
  };
  utterance.onerror = () => {
    if (token === generation) {
      window.dispatchEvent(new Event("westword:noaudio"));
      onError?.();
    }
  };
  window.speechSynthesis.speak(utterance);
}

export function stopTextSpeech() {
  generation++;
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

export function speakText(text: string, rate = getSpeechRate(), onEnd?: () => void, onError?: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
  generation++;
  const token = generation;
  window.speechSynthesis.cancel();
  window.dispatchEvent(new Event("westword:stop"));
  enqueue(text, rate, token, onEnd, onError);
  return true;
}

export function speakLines(lines: string[], _level: SpeechLevel, rate = getSpeechRate(), onLine?: (index: number) => void, onEnd?: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  generation++;
  const token = generation;
  window.speechSynthesis.cancel();
  window.dispatchEvent(new Event("westword:stop"));
  const next = (index: number) => {
    if (token !== generation) return;
    if (index >= lines.length) {
      onEnd?.();
      return;
    }
    onLine?.(index);
    enqueue(lines[index], rate, token, () => next(index + 1));
  };
  next(0);
}
