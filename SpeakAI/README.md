# 🎙️ SpeakAI — AI English Speaking Coach

A Flask-based AI speaking coach with a dark-glassmorphism SaaS interface, AOS scroll animations, cosmic background canvas engine, and Gemini 2.0 AI evaluation.

## Quick Start

```bash
python app.py
```

Visit **http://localhost:5000**

### Windows (PowerShell)
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
python app.py
```

### macOS / Linux
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```

## Gemini API Key

Get a free key at [Google AI Studio](https://aistudio.google.com/apikey) and put it in `.env` as `GEMINI_API_KEY`.
The application loads this file automatically at startup.
**Without a key, the app still works** — it automatically falls back to an offline rule-based analysis (word variety, sentence length, filler-word detection) so you can demo the full flow immediately.

## What's Built and Working

- **Landing Page**: AOS scroll animations, cosmic canvas background with shooting meteor energy streaks, dual infinite scrolling logo marquees, interactive live demo preview, touch/hover radiant card glow effects.
- **Auth System**: Register / Login / Logout / Edit profile / Password hashing (Bcrypt).
- **Dashboard**: Streak counter, practice minutes, skill breakdown radar chart, score trends, recent sessions.
- **AI Speaking Practice**: Microphone recording via browser Web Speech API, live transcription, Gemini AI evaluation (grammar, vocabulary, fluency, pacing, filler words, CEFR level).
- **Practice History**: Searchable list + full session detail view.
- **Vocabulary Bank**: Save suggested words directly from AI feedback with sample sentences.
- **Achievements & Streak Tracking**: Automated unlocks for 30/50/100 session milestones.
