import assert from "node:assert/strict";
import { test } from "node:test";
import { speakText } from "../src/lib/speech.ts";

test("speaks synchronously after cancelling and selects an English voice", async t => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const originalUtterance = Object.getOwnPropertyDescriptor(globalThis, "SpeechSynthesisUtterance");
  const calls = [];
  class Utterance {
    constructor(text) { this.text = text; }
  }
  const britishVoice = { lang: "en-GB", default: true };
  const speechSynthesis = {
    getVoices: () => [britishVoice, { lang: "fr-FR", default: false }],
    cancel: () => calls.push("cancel"),
    speak: utterance => calls.push(utterance),
  };
  Object.defineProperty(globalThis, "SpeechSynthesisUtterance", { configurable: true, value: Utterance });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      SpeechSynthesisUtterance: Utterance,
      speechSynthesis,
      dispatchEvent: () => true,
    },
  });
  t.after(() => {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else delete globalThis.window;
    if (originalUtterance) Object.defineProperty(globalThis, "SpeechSynthesisUtterance", originalUtterance);
    else delete globalThis.SpeechSynthesisUtterance;
  });

  assert.equal(speakText("Good morning", 0.75), true);
  assert.equal(calls[0], "cancel");
  assert.equal(calls[1].text, "Good morning");
  assert.equal(calls[1].voice, britishVoice);
  assert.equal(calls[1].lang, "en-GB");
  assert.equal(calls[1].rate, 0.75);
});
