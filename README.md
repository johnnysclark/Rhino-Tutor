# Rhino Tutor

A web-based teaching assistant for architecture students learning Rhino3D and Grasshopper. Built on Claude, deployable on Vercel, shareable via a single URL gated by a class password.

> **Don't want to pay per-token API costs?** See [`docs/CLAUDE_AI_PROJECT.md`](docs/CLAUDE_AI_PROJECT.md) for a no-code path where each student sets up their own Claude.ai Project using the same prompt, with usage hitting their own free/Pro quota instead of yours.

## What it does

- Streams answers from Claude using a teaching-focused system prompt
- Accepts hand-drawn sketches / photos (drag-drop or paperclip) and reads them as architectural intent
- Prompt-caches the system prompt so per-message cost stays low even at class scale
- Gates access with one shared class password (rotate by changing an env var)
- Rate-limits by IP and by session via Upstash Redis

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind
- Vercel AI SDK (`ai`, `@ai-sdk/anthropic`, `@ai-sdk/react`)
- Upstash Redis for rate limiting
- Deploys on Vercel

## Local setup

```bash
npm install
cp .env.local.example .env.local
# fill in the values in .env.local
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`.

## Required environment variables

| Variable | Notes |
|---|---|
| `ANTHROPIC_API_KEY` | From https://console.anthropic.com/settings/keys |
| `ANTHROPIC_MODEL` | Default `claude-sonnet-4-6`. Set to `claude-opus-4-7` to A/B test. |
| `CLASS_PASSWORD` | What students type at the login screen. |
| `AUTH_SECRET` | Long random hex string. `openssl rand -hex 32` |
| `UPSTASH_REDIS_REST_URL` | Free DB at https://console.upstash.com/ |
| `UPSTASH_REDIS_REST_TOKEN` | From the same Upstash dashboard. |

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the repo in https://vercel.com/new.
3. Add the env vars above in Vercel's Project Settings → Environment Variables.
4. Deploy. You'll get a `https://*.vercel.app` URL.
5. **Before sharing the URL:** set a monthly spending cap in https://console.anthropic.com/ (suggested: $100/month).
6. Share the URL + class password with your students.

## Tuning

- **Rate limits** — edit `lib/ratelimit.ts`. Currently 40 req/hour and 200/day per IP, 150/day per session.
- **Image limits** — edit `MAX_IMAGES` and `MAX_BYTES` in `components/Chat.tsx`.
- **System prompt** — edit `lib/prompt.ts`, push, Vercel redeploys in ~30s.
- **Suggested prompts** — edit `components/SuggestedPrompts.tsx`.

## Verifying before sharing

1. Local smoke test: send a text-only question, confirm streaming works.
2. Vision test: upload a hand-drawn floor plan and a Grasshopper screenshot.
3. Rate-limit test: send a burst of messages, confirm the limit kicks in.
4. Gate test: open incognito, hit `/` — should redirect to `/login`.
5. Mobile test: open on a phone, confirm chat layout and image picker work.
6. Cost sanity: after 50 messages, check the Anthropic console for cache hits.

## What's intentionally not here (yet)

- No chat history persistence (each visit is a fresh session — by design)
- No RAG over course materials or McNeel docs
- No per-student accounts or analytics
- No voice / canvas / file export

Drop any of these in later without rewriting the rest.
