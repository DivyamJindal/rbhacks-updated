# tCubed Developer Reference (Agent README)

This document is a working reference for collaborating on this codebase quickly.
It reflects the current implementation, not just intended behavior.

## 1) What this app is

`tCubed` is an AI-powered study app with:
- A marketing landing page (`/`)
- A main study workspace (`/app`) with chat, whiteboard, notes, snippets, concept graph, socratic mode, and interactive simulation generation
- A kids storyboard creator (`/storyboard`) that turns a child drawing into a story pipeline
- A Python Flask backend powering AI features

Primary user experience:
- User enters commands like `@lovelace`, `@magick`, `@easel`, `@socrates`, `@interactive`
- Frontend sends requests directly to Flask on `http://localhost:5001`
- Backend uses Google Gemini + utility libraries (gTTS, Manim, MoviePy)

---

## 2) Tech stack and runtime

## Frontend
- Next.js `15.1.7`
- React `18`
- TypeScript (strict mode)
- Tailwind CSS + custom CSS variables
- Framer Motion for animation
- KaTeX + react-katex for math
- html2pdf.js for export

## Backend
- Flask `3.0.0`
- flask-cors
- google-generativeai `0.8.0`
- gTTS for speech
- Manim + MoviePy for video generation

## Main ports
- Frontend: `3000`
- Backend: `5001` (actual)

Important: `next.config.ts` rewrites `/api/*` to port `5000`, but current frontend code mostly bypasses this and calls `http://localhost:5001` directly.

---

## 3) Project structure

## Root
- `package.json`: frontend scripts and deps
- `next.config.ts`: env passthrough + API rewrite rule
- `tailwind.config.ts`: theme mapped to CSS variables
- `src/app/globals.css`: design tokens, utility classes, animations
- `backend/`: Flask app and route blueprints

## Frontend app routes
- `src/app/page.tsx`: landing page composition
- `src/app/app/page.tsx`: main workspace (largest UI orchestrator)
- `src/app/storyboard/page.tsx`: kids storyboard flow
- `src/app/layout.tsx`: global metadata + shell
- `src/app/app/layout.tsx`: wraps workspace in `GamificationProvider`

## Backend
- `backend/app.py`: core Flask app + primary endpoints + blueprint registration
- `backend/routes/socratic.py`: socratic tutoring session endpoints
- `backend/routes/difficulty.py`: adaptive difficulty profile/adjust/explain APIs
- `backend/routes/multimodal.py`: multimodal analysis and extraction APIs
- `backend/routes/interactive.py`: generated HTML simulation endpoint + stream endpoint
- `backend/routes/storyboard.py`: 3-agent storyboard pipeline APIs

## Extra Next API routes (currently not the main execution path)
- `src/app/api/openai/route.ts`
- `src/app/api/elevenlabs/route.ts`

These are server routes in Next, but main UI currently calls Flask directly.

---

## 4) Frontend behavior and command model

Main command parser lives in `src/app/app/page.tsx`.

## Supported chat commands
- `@lovelace <prompt>`
  - Calls `POST /api/explanation`
  - Renders response via `MathContent`

- `@magick <prompt>`
  - Calls `POST /api/magick`
  - Shows generated mp4 if available, with optional script details

- `@easel [optional prompt]`
  - Captures whiteboard canvas as base64 png
  - Calls `POST /api/vision`

- `@socrates <topic>`
  - Opens `SocraticMode` overlay and drives `/api/socratic/*`

- `@save [title]`
  - Saves latest bot response into snippet library via global window function

- `@snippets`
  - Opens snippet modal

- `@connect [concept]`
  - Opens concept graph and/or injects concept node via global window function

- `@replay`
  - Opens session replay modal

- `@interactive <topic>`
  - Embeds `InteractiveRenderer`, which streams generated html from backend

- anything else
  - Treated as explanation request to `/api/explanation`

## Main workspace UI modules
- `MathContent`: LaTeX + markdown-ish rendering + syntax highlight
- `SocraticMode`: guided Q/A flow with hints + reveal
- `InteractiveRenderer`: live code stream + iframe sandbox preview
- `SnippetLibrary`: localStorage snippets, draggable into notes
- `ConceptGraph`: localStorage concept nodes/edges
- `SessionReplay`: localStorage session timeline playback tools
- `DifficultySelector`: profile + manual level adjustment UI
- gamification widgets: streak, level, XP bar, goals

## Local state / persistence
- snippets: `localStorage['tcubed_snippets']`
- concept graph: `localStorage['tcubed_concepts']`
- sessions: `localStorage['tcubed_sessions']`
- gamification: `localStorage['tCubed_gamification']`

---

## 5) Backend API reference (actual implementation)

Base URL: `http://localhost:5001`

## Core endpoints in `backend/app.py`

### `POST /api/explanation`
Body:
```json
{ "prompt": "Explain derivatives" }
```
Returns:
```json
{ "response": "..." }
```
Uses Gemini text model.

### `POST /api/vision`
Body:
```json
{ "prompt": "Analyze", "image": "<base64 png bytes>" }
```
Returns:
```json
{ "response": "..." }
```
Uses Gemini vision flow.

### `POST /api/speech`
Body:
```json
{ "prompt": "Hello" }
```
Returns base64 mp3 via gTTS:
```json
{ "response": "<base64 audio>" }
```

### `POST /api/magick`
Body:
```json
{ "prompt": "explain chain rule" }
```
Flow:
1. Ask Gemini to produce narration + Manim script
2. Generate mp3 narration with gTTS
3. Render mp4 via `manim`
4. Optionally merge audio/video with MoviePy

Success return shape:
```json
{
  "response": {
    "video": "<base64 mp4>",
    "type": "video/mp4",
    "script": "..."
  }
}
```

### `GET /api/health`
Returns simple health status.

## Socratic blueprint (`backend/routes/socratic.py`)
- `POST /api/socratic/start`
- `POST /api/socratic/respond`
- `POST /api/socratic/hint`
- `POST /api/socratic/reveal`

Sessions are in-memory dicts (not persistent), keyed by UUID.

## Difficulty blueprint (`backend/routes/difficulty.py`)
- `GET /api/difficulty/profile?user_id=...`
- `POST /api/difficulty/calibrate`
- `POST /api/difficulty/submit`
- `POST /api/difficulty/adjust`
- `POST /api/difficulty/explain`

Profiles are in-memory (MVP). Manual level adjustment is what main UI currently uses.

## Multimodal blueprint (`backend/routes/multimodal.py`)
- `POST /api/multimodal/analyze`
- `POST /api/multimodal/transcribe`
- `POST /api/multimodal/extract-text`

Note: transcribe endpoint currently returns placeholder text requiring external STT setup.

## Interactive blueprint (`backend/routes/interactive.py`)
- `POST /api/interactive`
- `POST /api/interactive/stream` (SSE-style chunks)

Returns generated self-contained HTML simulations.

## Storyboard blueprint (`backend/routes/storyboard.py`, url prefix `/api/storyboard`)
- `POST /api/storyboard/character`
- `POST /api/storyboard/story`
- `POST /api/storyboard/scene-image`
- `POST /api/storyboard/generate` (full pipeline used by frontend)

---

## 6) Storyboard app flow (`/storyboard`)

Primary flow in `src/app/storyboard/page.tsx`:
1. Child draws character on canvas
2. Child names character
3. Child picks theme or custom topic
4. Frontend calls `POST /api/storyboard/generate`
5. Story scenes render with:
   - choice scenes
   - quiz scenes
   - final moral
6. Browser speech synthesis can read scene text

If backend generation fails, a fallback demo story is used in frontend.

---

## 7) Environment setup

## Frontend env
Current code can run without frontend env vars for main path, because it calls Flask directly.
Optional variables used by Next API routes:
- `OPENAI_API_KEY` (for `src/app/api/openai/route.ts`)
- `ELEVENLABS_API_KEY` (for `src/app/api/elevenlabs/route.ts`)

## Backend env
In `backend/.env`:
- `GOOGLE_GEMINI_API_KEY=...`

Important mismatch to know:
- `backend/app.py` reads `GOOGLE_GEMINI_API_KEY`
- Some blueprints (`difficulty.py`, `multimodal.py`) configure with `GEMINI_API_KEY`

For consistency, set both for now when running locally:
```env
GOOGLE_GEMINI_API_KEY=...
GEMINI_API_KEY=...
```

---

## 8) Runbook (local dev)

## Start frontend
```bash
npm install
npm run dev
```

## Start backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open:
- `http://localhost:3000` (landing)
- `http://localhost:3000/app` (workspace)
- `http://localhost:3000/storyboard` (story app)

---

## 9) Known implementation mismatches and risk list

These are useful to keep in mind before making feature changes.

1. Port mismatch in rewrite config
- `next.config.ts` rewrites `/api/*` to port `5000`
- Flask runs on `5001`
- Current UI avoids this by hardcoding `http://localhost:5001`

2. Environment variable mismatch in backend
- Mixed use of `GOOGLE_GEMINI_API_KEY` and `GEMINI_API_KEY`

3. Legacy/unused Next API routes can fail at startup
- `src/app/api/openai/route.ts` throws if `OPENAI_API_KEY` missing
- `src/app/api/elevenlabs/route.ts` throws if `ELEVENLABS_API_KEY` missing
- Main UI does not currently rely on these routes

4. Session replay integration is partial
- Replay component exposes global recording funcs
- Main chat flow does not currently call these hooks, so sessions may stay empty unless wired manually

5. Gamification actions are mostly passive
- UI displays XP/streak/goals
- Main command handlers do not consistently call `addXp` / `incrementGoalProgress`

6. Large single-file orchestrator
- `src/app/app/page.tsx` centralizes many concerns and is high-change-risk

---

## 10) Practical collaboration map (where to edit for what)

- Chat command behavior: `src/app/app/page.tsx`
- Math rendering or markdown rendering issues: `src/components/MathContent.tsx`
- Socratic interactions: `src/components/SocraticMode.tsx` + `backend/routes/socratic.py`
- Interactive simulation output: `src/components/InteractiveRenderer.tsx` + `backend/routes/interactive.py`
- Storybook pipeline: `src/app/storyboard/page.tsx` + `backend/routes/storyboard.py`
- Difficulty UX: `src/components/DifficultySelector.tsx` + `backend/routes/difficulty.py`
- Whiteboard behavior: `src/app/app/page.tsx` (canvas logic)
- Styling/theme: `src/app/globals.css`, `tailwind.config.ts`

---

## 11) Suggested first stabilization tasks (high leverage)

If we start hardening the app together, this order is pragmatic:

1. Unify backend env variable usage (`GOOGLE_GEMINI_API_KEY` only)
2. Align API routing strategy:
   - either use Next rewrites and relative `/api/*`, or
   - keep direct `:5001` calls and remove stale rewrite
3. Disable or refactor legacy Next API routes if not used
4. Extract command handling from `src/app/app/page.tsx` into service hooks/modules
5. Wire session replay and gamification events into chat lifecycle
6. Add lightweight API contract checks for backend endpoints

---

## 12) Current scripts

From `package.json`:
- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`

Backend has no dedicated script runner yet; run `python app.py`.

---

## 13) Quick command cheatsheet for manual testing

In `/app` chat input:
- `@lovelace Explain derivatives with examples`
- `@magick visualise chain rule`
- Draw on whiteboard, then `@easel solve this`
- `@socrates Newton's second law`
- `@interactive moon phases`
- `@save Chain Rule Notes`
- `@snippets`
- `@connect Momentum`
- `@replay`

---

## 14) Notes for future contributors

- This codebase is feature-rich but currently MVP-style in reliability.
- Many features rely on local browser state and in-memory backend stores.
- Before large refactors, lock down API and state contracts to avoid regressions.
- Keep frontend/backend contracts explicit (payload schemas and expected return shape).

