"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import { askTutor, tutorKeys, tutorPrompt, type TutorMessage } from "../lib/ai";

export function ExplainButton({ text }: { text: string }) {
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function explain() {
    setBusy(true);
    setError("");
    try {
      setAnswer(await askTutor(tutorPrompt(text)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось получить ответ от ИИ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="explainWrap">
      <button className="explainButton" type="button" onClick={explain} disabled={busy} aria-label={`Объяснить: ${text}`}>
        {busy ? <LoaderCircle size={15} className="spin" /> : <Sparkles size={15} />}
        <span>{busy ? "Объясняю…" : "✨ Объясни"}</span>
      </button>
      {(answer || error) && <span className="explainAnswer" role={error ? "alert" : "status"}>{error || answer}</span>}
    </span>
  );
}

export function AIChat() {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const conversation = [...messages, { role: "user" as const, content: text }];
    setMessages(conversation);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const context = conversation.map(({ role, content }) => `${role === "user" ? "Ученик" : "Репетитор"}: ${content}`).join("\n");
      const answer = await askTutor(`Ты — ИИ-репетитор английского языка для русскоязычного ученика. Объясняй дружелюбно, кратко и с примерами.\n\n${context}`);
      setMessages([...conversation, { role: "assistant", content: answer }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось получить ответ от ИИ.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="aiChatPage">
      <div className="sectionhead welcome"><h1>ИИ-чат</h1><span>Gemini · Groq Router</span></div>
      <div className="box chatPanel">
        <div className="chatMessages" aria-live="polite">
          {!messages.length && <div className="empty"><Sparkles size={30} /><h3>Твой ИИ-репетитор</h3><p>Задай вопрос об английском, попроси объяснить правило или придумать пример.</p></div>}
          {messages.map((message, index) => <article className={`chatMessage ${message.role}`} key={index}>
            <small>{message.role === "user" ? "Ты" : "ИИ-репетитор"}</small><p>{message.content}</p>
          </article>)}
          {busy && <p className="chatPending"><LoaderCircle size={17} className="spin" />Репетитор готовит ответ…</p>}
          {error && <p className="chatError" role="alert">{error}</p>}
        </div>
        <form className="chatComposer" onSubmit={send}>
          <label className="srOnly" htmlFor="tutor-prompt">Сообщение репетитору</label>
          <textarea id="tutor-prompt" rows={2} value={input} onChange={(event) => setInput(event.target.value)} placeholder="Например: чем отличается say от tell?" />
          <button className="primary" type="submit" disabled={!input.trim() || busy}><Send size={17} />Отправить</button>
        </form>
        <small className="aiPrivacy">Запросы отправляются напрямую выбранному провайдеру. Ключи хранятся только в localStorage этого браузера.</small>
      </div>
    </section>
  );
}

export function AISettings() {
  const [gemini, setGemini] = useState("");
  const [groq, setGroq] = useState("");
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      setGemini(localStorage.getItem(tutorKeys.gemini) || "");
      setGroq(localStorage.getItem(tutorKeys.groq) || "");
    } catch {
      setStatus("Не удалось прочитать ключи из localStorage.");
    }
    setReady(true);
  }, []);

  function save() {
    try {
      if (gemini.trim()) localStorage.setItem(tutorKeys.gemini, gemini.trim());
      else localStorage.removeItem(tutorKeys.gemini);
      if (groq.trim()) localStorage.setItem(tutorKeys.groq, groq.trim());
      else localStorage.removeItem(tutorKeys.groq);
      setStatus("Ключи сохранены в этом браузере.");
    } catch {
      setStatus("Не удалось сохранить ключи. Проверь настройки хранилища браузера.");
    }
  }

  return <section className="aiSettings">
    <div className="sectionhead"><h2>ИИ-репетитор</h2></div>
    <div className="box aiKeyForm">
      <p>Сначала используется Gemini. Если Gemini отвечает ошибкой лимита (429), запрос автоматически переключается на Groq.</p>
      <label>Google Gemini API key<input autoComplete="off" type="password" value={gemini} onChange={event => setGemini(event.target.value)} placeholder="Вставь ключ Gemini" /></label>
      <label>Groq API key<input autoComplete="off" type="password" value={groq} onChange={event => setGroq(event.target.value)} placeholder="Вставь ключ Groq" /></label>
      <div className="aiKeyActions"><button className="primary" type="button" onClick={save} disabled={!ready}>Сохранить ключи</button><small role="status">{status}</small></div>
      <small>Ключи доступны только этому браузеру и не отправляются на сервер Westword.</small>
    </div>
  </section>;
}
