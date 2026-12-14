# Westword 6.0

Мобильное приложение для изучения английского на Next.js App Router. `npm run build` создаёт статический экспорт в `out/`; Cloudflare Workers раздаёт его через `wrangler.jsonc`.

## Разработка

- `npm ci` — установить зависимости.
- `npm run dev` — запустить локальный Next.js.
- `npm run typecheck` — проверить типы.
- `npm run build` — собрать статический сайт.
- `npm run deploy` — собрать сайт и опубликовать Worker через Wrangler.

Для ИИ-репетитора добавьте Gemini и/или Groq API key во вкладке «Прогресс». Ключи сохраняются в localStorage текущего браузера; при лимите Gemini (429) запрос автоматически переключается на Groq.