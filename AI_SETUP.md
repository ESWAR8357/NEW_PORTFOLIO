# Ask Eswar: Gemini 3.5 Flash-Lite

The Vercel serverless function calls the official Gemini Developer API with a server-side key. All visitor answers use the public portfolio context. A clearly labeled deterministic portfolio FAQ works when Gemini is offline, unavailable, or not yet configured.

## Setup on Vercel
1. Create a dedicated key in [Google AI Studio](https://aistudio.google.com/api-keys), preferably in an eligible free-tier project. Do not enable paid billing without approval.
2. In the portfolio's Vercel project, add sensitive environment variable `GEMINI_API_KEY` for the appropriate deployment target.
3. Set optional `GEMINI_MODEL` to `gemini-3.5-flash-lite` (the default). Redeploy after configuration.
4. Verify `POST /api/chat` returns `source: "gemini"` and a grounded answer. `source: "portfolio-faq"` indicates fallback, not an AI result.

The key must never be placed in HTML, JavaScript, content.json, Git, or chat messages. Keep it server-side. Existing Ollama settings are no longer used. The function validates input, limits messages and response tokens, times out after 12 seconds, and has an in-memory per-instance rate limit. On a public site, monitor quota and use provider-side limits.

Official documentation: [Gemini 3.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite), [text generation](https://ai.google.dev/gemini-api/docs/generate-content/text-generation).
