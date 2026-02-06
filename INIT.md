# tCubed - Project Init & Context

## Overview

**tCubed** is an AI-powered educational study companion aligned with **SDG 4: Quality Education**. It combines a modern workspace interface with multimodal AI capabilities to transform passive studying into an interactive learning experience.

## Architecture Summary

```
┌─────────────────────────────────────────────────────────────┐
│                    🎓 tCubed Frontend                        │
│                  (Next.js 15 + React 18)                    │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  💬 Chat    │  │ 🎨 Canvas   │  │   📝 Notes Panel    │ │
│  │ @lovelace   │  │  @easel     │  │   Personal Notes    │ │
│  │ @magick     │  │  Drawing    │  │   PDF Export        │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                📐 Spaces System                         │ │
│  │   Algebra   |   Geometry   |   Calculus   |   ...      │ │
│  └─────────────────────────────────────────────────────────┘ │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP API (port 8000)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    🐍 Flask Backend                          │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌─────────────────┐   │
│  │ /explanation │  │   /vision    │  │    /magick      │   │
│  │   Gemini 3   │  │ Gemini Vision│  │  Manim + gTTS   │   │
│  └──────────────┘  └──────────────┘  └─────────────────┘   │
│                                                             │
│  ┌──────────────┐  ┌──────────────────────────────────┐    │
│  │   /speech    │  │         Google Gemini 3 Flash     │    │
│  │    gTTS      │  │         (AI Engine Core)          │    │
│  └──────────────┘  └──────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Current Features

### 🧠 @lovelace - AI Tutor
- Context-aware explanations powered by Gemini 3 Flash
- LaTeX math rendering with KaTeX
- Markdown formatting support

### 🎬 @magick - Concept Visualization
- Generates animated educational videos using Manim
- Text-to-speech narration with gTTS
- Combined video + audio output

### 🎨 @easel - Smart Whiteboard
- Canvas-based drawing interface
- Vision API analysis of handwritten math
- Instant problem-solving feedback

### ⚡ Workspace Features
- **Spaces** - Subject-based organization (Algebra, Geometry, etc.)
- **Notes Panel** - Personal note-taking
- **PDF Export** - Download conversation + notes
- **TTS Playback** - Listen to AI responses
- **Desmos Integration** - Quick graphing calculator access

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15.1.7, React 18, TypeScript |
| **Styling** | Tailwind CSS, Custom CSS Variables |
| **UI Components** | Radix UI, Lucide Icons |
| **Math Rendering** | KaTeX |
| **Backend** | Flask (Python) |
| **AI Engine** | Google Gemini 3 Flash Preview |
| **Video Generation** | Manim Community Edition, MoviePy |
| **TTS** | gTTS (Google Text-to-Speech) |

## Development Commands

```bash
# Frontend
npm run dev          # Start dev server (port 3000)
npm run build        # Production build
npm run lint         # ESLint check

# Backend (from /backend directory)
source venv/bin/activate
python app.py        # Start Flask (port 8000)
```

## Environment Variables

### Frontend (.env.local)
```env
# Optional - frontend uses Flask backend directly
```

### Backend (backend/.env)
```env
GOOGLE_GEMINI_API_KEY=your_api_key_here
```

## Key Files

| File | Purpose |
|------|---------|
| `src/app/page.tsx` | Main application (898 lines) - all UI + logic |
| `src/components/MathContent.tsx` | LaTeX + Markdown rendering |
| `backend/app.py` | Flask API endpoints |
| `src/app/globals.css` | Custom styling + theme |

## SDG 4: Quality Education Alignment

This project directly supports **SDG 4** targets:
- **4.1** - Free, quality primary/secondary education
- **4.3** - Equal access to affordable technical/vocational education
- **4.4** - Increase skills for employment and entrepreneurship
- **4.c** - Increase supply of qualified teachers

By making AI-powered tutoring accessible, tCubed democratizes quality education.
