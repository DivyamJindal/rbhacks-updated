# tCubed - AI-Powered Study Companion 🎓✨

![Project Status](https://img.shields.io/badge/Status-Active_Development-success?style=for-the-badge&color=2ecc71)
![Tech Stack](https://img.shields.io/badge/Stack-Next.js_15_|_Flask_|_Gemini_3-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-purple?style=for-the-badge)

**tCubed** is a next-generation education platform designed to revolutionize how students learn. By combining a clean, reliable workspace with powerful AI tools, it transforms passive studying into an interactive, engaging experience.

Aligned with **SDG 4: Quality Education**, tCubed leverages Google's **Gemini 3 Flash** to provide instant, multimodal tutoring.

![App Demo](screenshots/demo.png)

## 🚀 Key Features

### 🧠 **@lovelace** - Your AI Tutor
Ask anything, anytime. Lovelace isn't just a chatbot; it's a context-aware tutor capable of explaining complex topics, solving math problems, and rendering beautiful LaTeX equations instantly.
- **Powered by:** Gemini 3 Flash Preview
- **Usage:** Type `@lovelace <your question>`

### 🎬 **@magick** - Concept Visualization
Don't just read about it—watch it. Magick automatically generates animated videos (using Manim) to visualize abstract concepts like calculus or physics in seconds.
- **Powered by:** Gemini + Manim Community Edition
- **Usage:** Type `@magick generate a video about <topic>`

### 🎨 **@easel** - Smart Whiteboard
Draw your problems on the canvas, and let the AI analyze them. Whether it's a geometry sketch or a handwritten equation, Easel understands your handwriting and provides instant feedback.
- **Powered by:** Gemini Vision
- **Usage:** Draw on the canvas, then type `@easel analyze this`

### ⚡ **Modern Workspace**
- **Distraction-Free UI:** Inspired by Notion and Linear, utilizing a clean, glassmorphism aesthetic.
- **Spaces:** Organize your study sessions by subject (Algebra, Calculus, Biology).
- **Interactive Canvas:** Full-featured drawing capability with infinite possibilities.
- **Notes Panel:** Keep your thoughts organized alongside your AI tutor.

---

## 🛠️ Technology Stack

**Frontend:**
*   **Framework:** Next.js 15 (React)
*   **Styling:** Tailwind CSS + Custom CSS Variables
*   **Components:** Radix UI, Lucide Icons
*   **Math Rendering:** KaTeX

**Backend:**
*   **Server:** Flask (Python)
*   **AI Engine:** Google Gemini 3 Flash Preview (`google-generativeai`)
*   **Video Generation:** Manim Community Edition (`manim`, `moviepy`)
*   **Speech:** Google TTS (`gTTS`)

---

## 🏃‍♂️ Getting Started

### Prerequisites
*   Node.js (v18+)
*   Python (v3.10+)
*   FFmpeg & LaTeX (Required for video generation)

### 1. Clone the Repository
```bash
git clone https://github.com/DivyamJindal/redbrickhacks.git
cd redbrickhacks
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the `backend` folder:
```env
GOOGLE_GEMINI_API_KEY=your_api_key_here
```

### 3. Frontend Setup
```bash
# Return to root directory
cd ..
npm install
```

### 4. Run the App
**Terminal 1 (Backend):**
```bash
cd backend
source venv/bin/activate
python app.py
```

**Terminal 2 (Frontend):**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start learning! 🚀

---

## 🔮 Roadmap
- [ ] **Learning Analytics:** Track content consumption to optimize study patterns.
- [ ] **"Brain-Rot" Mode:** Generate TikTok-style educational shorts for engaging revision.
- [ ] **Proactive AI:** The AI will ask *you* questions to test your understanding.
