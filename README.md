# Hakka Workplace Learning Platform

Backend for intermediate Sixian Hakka learners, with Hailu comparison. The stack is Node.js 20, Express, TypeScript, Prisma, PostgreSQL, React, Vite, and PWA.

## Project layout

- `src/`: Express API.
- `prisma/`: schema, PostgreSQL migration, and 12 workplace vocabulary cards.
- `frontend/`: mobile-first React PWA.
- `tests/api.test.ts`: Vitest and Supertest API tests.
- `render.yaml`: PostgreSQL, API service, persistent upload disk, static frontend, and SPA rewrite.

## Run locally

Requirements: Node.js 20+, npm, and PostgreSQL.

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to your PostgreSQL connection string.
2. Install backend packages with `npm install`.
3. Run `npm run build`, then `npm start`. Startup applies Prisma migrations, seeds the demo profile and cards, and starts the API.
4. In a second terminal, run `cd frontend`, `npm install`, and `npm run dev`. Vite runs at `http://localhost:5173`; the API defaults to `http://localhost:3000`.

The demo learner ID is `00000000-0000-4000-8000-000000000001`. Seeding is repeatable and updates cards by topic and Mandarin term.

## Frontend

- Home shows weekly minutes, goal progress, three practice links, a weekend family prompt, and manual minute entry for conversations with elders.
- Workplace cards support topic filters and search. Sixian and its romanization are shown first; natural mixed speech is expandable. Hailu listening comparison explains differences without pronunciation scoring.
- AI practice includes breakroom conversation, project delay, and explaining a new tool. Learners can mix Mandarin when they get stuck.
- The 15-second check-in wall records with MediaRecorder, stops automatically at 15 seconds, allows retakes, uploads clips, plays recordings, and supports likes.
- PWA assets are cached by a service worker for installable mobile use.

Seed cards contain no audio URLs. The UI says when real recordings are unavailable and never presents placeholder audio as a human recording. External audio URLs are labeled as having an unverified source.

## API

- `GET /api/health`: service and database health.
- `GET /api/cards?topic=technology&q=AI`: card search.
- `POST /api/roleplay/reply`: JSON `{ "scenario": "...", "userInput": "..." }`. Without `LLM_API_KEY`, returns a local rules-based mock. With a key, tries an OpenAI-compatible Chat Completions endpoint and falls back to mock on failure.
- `GET /api/checkins`: recent recordings.
- `POST /api/checkins`: multipart fields `audio`, `promptTitle`, and `durationSec`. Supported extensions: mp3, m4a, wav, ogg, webm, aac. Audio MIME type is required, the file limit is 2 MB, and duration must be 1–20 seconds.
- `POST /api/checkins/:id/like`: increments likes.
- `GET /api/weekly-summary`: minutes this week, goal completion, and one elder-verification card.
- `POST /api/study-logs`: JSON `{ "activityType": "card", "minutes": 5 }` for practice or manually logged conversations.

The frontend reads `VITE_API_BASE_URL`. Requests still wait for the backend; if a request takes longer than 2.5 seconds, the interface displays “後端喚醒中”.

## Tests

Run `npm test`. Coverage includes health, card filtering, roleplay mock mode, CORS allow/block behavior, rejection of recordings longer than 20 seconds, rejection of non-audio files, and the 2 MB upload limit. Prisma calls are mocked, so tests do not require PostgreSQL.

## Render deployment

The root `render.yaml` defines PostgreSQL, a Node web service, a persistent disk mounted at `/var/data`, and a Vite static site. The API start command applies migrations and seeds before listening. The static site build receives `VITE_API_BASE_URL` and rewrites SPA paths to `index.html`. CORS allows the configured frontend origin and local Vite development origins only.

The API service uses a paid plan because Render persistent disks require a paid web service. Set `LLM_API_KEY` in the Render dashboard only if the LLM option is needed. Never put secrets in frontend variables.

## Before pushing to GitHub

- [ ] Keep `.env`, database credentials, LLM keys, and private recordings out of Git; commit only `.env.example`.
- [ ] Run `npm test`, `npm run build`, and `cd frontend && npm run build`.
- [ ] Verify Render's `FRONTEND_ORIGIN`, `VITE_API_BASE_URL`, `DATABASE_URL`, and `UPLOAD_DIR` values.
- [ ] Confirm uploads use the persistent disk and production uses HTTPS.
- [ ] Have Sixian romanization reviewed by qualified speakers or elders. Do not include unlicensed teaching materials, dictionaries, textbook excerpts, or recordings in seeds, tests, or commits.
- [ ] Upload only recordings you created or have explicit rights to use, and retain source and license records.
