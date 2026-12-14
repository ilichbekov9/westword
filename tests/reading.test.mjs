import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import books from "../src/lib/reading.json" with { type: "json" };

const words = text => text.match(/[a-zA-Z]+(?:[’'-][a-zA-Z]+)*/g) || [];
const normalize = text => text.toLowerCase().replaceAll("’", "'");

test("every default book contains a translated 500-700 word opening", () => {
  assert.equal(books.length, 120);
  for (const book of books) {
    const paragraphs = book.pages.flat();
    const count = paragraphs.reduce((total, paragraph) => total + words(paragraph.en).length, 0);
    assert.ok(count >= 500 && count <= 700, `${book.title}: ${count} words`);
    for (const page of book.pages) {
      const translations = page.find(paragraph => paragraph.translations)?.translations;
      if (!translations) continue;
      for (const paragraph of page) {
        for (const word of words(paragraph.en)) {
          assert.ok(translations[normalize(word)], `${book.title}: missing translation for ${word}`);
        }
      }
    }
  }
});

test("all book cover files and the visual fallback exist", () => {
  for (const book of books) assert.ok(existsSync(`public/books/${book.cover}.svg`), book.cover);
  assert.ok(existsSync("public/books/fallback.svg"));
});
