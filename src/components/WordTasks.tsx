"use client";

import { FormEvent, useEffect, useState } from "react";
import { Plus, Volume2, X } from "lucide-react";

type CustomWord = { id: string; phrase: string; meaning: string; examples: string[] };
const STORAGE_KEY = "westword-custom-words-v1";

function examplesFor(phrase: string) {
  return [
    `I learned the phrase "${phrase}" today.`,
    `Could you explain what "${phrase}" means?`,
    `I wrote down "${phrase}" to practice it later.`,
  ];
}

function speak(text: string, rate: number) {
  if (!("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function WordTasks() {
  const [words, setWords] = useState<CustomWord[]>([]);
  const [phrase, setPhrase] = useState("");
  const [meaning, setMeaning] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed)) throw new Error("Некорректный формат списка.");
        setWords(parsed);
      }
    } catch {
      setMessage("Не удалось загрузить твои слова из localStorage.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
    } catch {
      setMessage("Не удалось сохранить слова. Проверь доступное место в браузере.");
    }
  }, [ready, words]);

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanPhrase = phrase.trim();
    if (!cleanPhrase) return;
    setWords(current => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, phrase: cleanPhrase, meaning: meaning.trim(), examples: examplesFor(cleanPhrase) }, ...current]);
    setPhrase("");
    setMeaning("");
    setMessage("Добавлено. Примеры сгенерированы автоматически.");
  }

  function play(text: string, rate: number) {
    setMessage(speak(text, rate) ? `Озвучивание ${rate === 1 ? "1.0x" : "0.75x"}` : "В этом браузере недоступен Web Speech API.");
  }

  return <section className="wordTasks">
    <div className="sectionhead"><h2>Мои слова и задания</h2><small>{words.length} слов</small></div>
    <div className="box wordTasksBox">
      <form className="customWordForm" onSubmit={add}>
        <label>Слово или фраза<input value={phrase} onChange={event => setPhrase(event.target.value)} placeholder="Например, take a break" /></label>
        <label>Перевод (необязательно)<input value={meaning} onChange={event => setMeaning(event.target.value)} placeholder="сделать перерыв" /></label>
        <button className="primary" type="submit" disabled={!phrase.trim()}><Plus size={18} />Добавить</button>
      </form>
      {message && <small className="wordTaskStatus" role="status">{message}</small>}
      {words.length ? <div className="customWordList">{words.map(word => <article className="customWord" key={word.id}>
        <div className="customWordTitle"><div><b lang="en">{word.phrase}</b>{word.meaning && <span>{word.meaning}</span>}</div><button className="iconbtn" aria-label={`Удалить ${word.phrase}`} onClick={() => setWords(current => current.filter(item => item.id !== word.id))}><X size={19} /></button></div>
        {word.examples.map(example => <div className="customExample" key={example}><span lang="en">{example}</span><div><button className="secondary" onClick={() => play(example, 1)}><Volume2 size={16} />1.0x</button><button className="secondary" onClick={() => play(example, 0.75)}><Volume2 size={16} />0.75x</button></div></div>)}
      </article>)}</div> : <p className="customWordsEmpty">Добавь слово или фразу — Westword сохранит её и подготовит примеры для тренировки и озвучивания.</p>}
    </div>
  </section>;
}
