# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

tCubed is an educational AI platform combining Next.js frontend with Flask backend for interactive learning. Features AI-powered explanations, vision analysis for handwritten problems, text-to-speech, animated video generation with Manim, Socratic dialogue mode, and interactive HTML simulations.

## Architecture

### Frontend (Next.js 15)
- **Framework**: Next.js 15+ with Turbopack, React 18, TypeScript
- **Styling**: Tailwind CSS with custom theme
- **Key Libraries**: Radix UI, KaTeX (LaTeX math), react-syntax-highlighter, html2pdf.js, lucide-react, framer-motion

### Backend (Flask)
- **Location**: `backend/app.py` (port 5001)
- **AI Provider**: Google Gemini (`gemini-3-flash-preview`, `gemini-2.0-flash`)
- **TTS**: gTTS (Google Text-to-Speech)
- **Video Generation**: Manim + moviepy
- **Virtual Environment**: `backend/venv/`

### Route Blueprints
Backend uses Flask blueprints in `backend/routes/`:
- `socratic.py`: Socratic dialogue mode (guided questioning instead of direct answers)
- `difficulty.py`: Adaptive difficulty selection
- `multimodal.py`: Multimodal input handling
- `interactive.py`: HTML5 simulation generation
- `storyboard.py`: Storyboard generation

## Development Commands

### Full Stack (both required)
```bash
# Terminal 1 - Frontend (port 3000)
npm run dev

# Terminal 2 - Backend (port 5001)
cd backend && source venv/bin/activate && python app.py
```

### Frontend Only
```bash
npm run dev          # Dev server with Turbopack
npm run build        # Production build
npm run lint         # ESLint
```

### Backend Only
```bash
cd backend
source venv/bin/activate
python app.py
```

## Environment Variables

**Root `.env` or `.env.local`:**
```
ELEVENLABS_API_KEY=your_key  # Optional alternative TTS
```

**`backend/.env`:**
```
GOOGLE_GEMINI_API_KEY=your_gemini_api_key
```

## Special Chat Commands

Commands are triggered by prefixes in the chat input:
- `@lovelace <question>`: AI explanations with LaTeX rendering
- `@magick <topic>`: Generate animated Manim videos
- `@easel analyze this`: Analyze whiteboard canvas via Vision API
- `@whiteboard`: Alternative whiteboard analysis

## API Endpoints

**Main endpoints in `backend/app.py`:**
- `POST /api/explanation`: Text explanations with LaTeX
- `POST /api/vision`: Handwritten math analysis (base64 image)
- `POST /api/speech`: Text-to-speech (returns base64 audio)
- `POST /api/magick`: Manim video generation with narration
- `GET /api/health`: Health check

**Socratic routes (`/api/socratic/*`):**
- `POST /start`: Start dialogue session with topic
- `POST /respond`: Submit answer, get next question
- `POST /hint`: Get progressive hint (3 levels)
- `POST /reveal`: Reveal full answer, end session

**Interactive routes:**
- `POST /api/interactive`: Generate HTML5 simulation
- `POST /api/interactive/stream`: Stream simulation generation

## Important Notes

### Port Configuration
- Next.js rewrites `/api/:path*` to `http://localhost:5000/api/:path*` (see `next.config.ts`)
- Flask backend actually runs on port 5001
- Frontend code may use direct port references for backend calls

### Path Aliases
TypeScript uses `@/*` for `./src/*` imports.

### Manim Code Structure
Generated Manim scripts must use this exact structure:
```python
from manim import *

class MathScene(Scene):
    def construct(self):
        # Animation code
```

### LaTeX Formatting
- Display mode: `\[...\]`
- Inline mode: `\(...\)`

### Prerequisites for Video Generation
- FFmpeg and LaTeX must be installed on the system for Manim to work
