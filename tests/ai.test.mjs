import assert from "node:assert/strict";
import { test } from "node:test";
import { askTutor } from "../src/lib/ai.ts";

function stubBrowser(t, values, fetcher) {
  const storageDescriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const previousFetch = globalThis.fetch;
  const data = new Map(Object.entries(values));
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: key => data.get(key) ?? null },
  });
  globalThis.fetch = fetcher;
  t.after(() => {
    globalThis.fetch = previousFetch;
    if (storageDescriptor) Object.defineProperty(globalThis, "localStorage", storageDescriptor);
    else delete globalThis.localStorage;
  });
}

test("retries Gemini rate limits through Groq", async t => {
  const calls = [];
  stubBrowser(t, {
    "westword-gemini-api-key": "gemini-test",
    "westword-groq-api-key": "groq-test",
  }, async (url, init) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("generativelanguage.googleapis.com")) return new Response("{}", { status: 429 });
    return new Response(JSON.stringify({ choices: [{ message: { content: "fallback answer" } }] }), { status: 200 });
  });

  assert.equal(await askTutor("Explain this"), "fallback answer");
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /generativelanguage\.googleapis\.com/);
  assert.equal(calls[1].url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(calls[1].init.headers.Authorization, "Bearer groq-test");
});

test("does not switch providers for non-rate-limit Gemini errors", async t => {
  let calls = 0;
  stubBrowser(t, {
    "westword-gemini-api-key": "gemini-test",
    "westword-groq-api-key": "groq-test",
  }, async () => {
    calls += 1;
    return new Response(JSON.stringify({ error: { message: "invalid key" } }), { status: 401 });
  });

  await assert.rejects(askTutor("Explain this"), /ошибку 401: invalid key/);
  assert.equal(calls, 1);
});
