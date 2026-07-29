<div align="center">

# 🎙️ SpeakAI — AI English Speaking Coach

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0%2B-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.0_AI-8E75B2?style=for-the-badge&logo=googlecloud&logoColor=white)](https://aistudio.google.com/)
[![AOS Animations](https://img.shields.io/badge/AOS-Animate_On_Scroll-6366F1?style=for-the-badge)](https://michalsnik.github.io/aos/)
[![Glassmorphism](https://img.shields.io/badge/Design-Dark_Glassmorphism-A855F7?style=for-the-badge)](https://github.com/khannikhat4567-ops/Speak_ai_coach)

*Master real-time spoken English with instant AI feedback on grammar, vocabulary, fluency, pacing, and confidence.*

[Features](#-key-features) • [Quick Start](#-quick-start) • [Environment Setup](#-environment-setup) • [Architecture](#-project-architecture) • [Tech Stack](#-technology-stack)

---

</div>

## 📖 Overview

**SpeakAI** is an advanced Flask-based web application powered by **Google Gemini 2.0 AI** that acts as your personal 24/7 spoken English coach. It captures live mic audio via the browser Web Speech API, performs real-time speech-to-text transcription, and delivers comprehensive AI feedback including grammar corrections, rich vocabulary synonyms, fluency scoring, filler word detection, and CEFR level tracking.

The application features a state-of-the-art **Dark Glassmorphism SaaS design** with **AOS (Animate On Scroll)** entrance effects, an interactive **Cosmic Canvas engine** with shooting meteor trails and starburst explosions, **dual infinite marquee tickers**, and **touch-activated radiant card glow animations**.

---

## ✨ Key Features

### 🌌 1. Ultra-Premium Landing Page
- **AOS Animations**: Staggered `fade-up`, `zoom-in`, and `flip-up` scroll reveals on cards and headers.
- **Cosmic Canvas Engine**: HTML5 Canvas rendering twinkling starfields, shooting meteor energy trails (purple, cyan, gold flame tails), and cursor/touch starburst explosions.
- **Infinite Marquee Tickers**: Dual-direction infinite scrolling bands displaying trusted partner badges and live learner stats.
- **Touch & Hover Radiant Glow**: Every card across the site responds to touch/hover with a radiant purple/magenta/cyan neon backlight aura and pointer spot glow.
- **Live Interactive Demo**: Simulates live microphone recording, waveform bars, real-time transcriptions, and instant AI feedback boxes.

### 🎙️ 2. AI-Powered Speaking Practice
- **Real-Time Speech Transcription**: Speak naturally out loud; browser speech-to-text transcribes your voice with high accuracy.
- **Gemini 2.0 AI Evaluation**: Analyzes transcripts for:
  - **Grammatical Accuracy**: Highlights mistakes with corrected sentences and plain-English explanations.
  - **Vocabulary Expander**: Recommends advanced synonyms, idioms, and formal phrasing.
  - **Fluency & Pacing**: Scores tempo, hesitations, and detects filler words (*"um"*, *"uh"*, *"like"*).
  - **Confidence Score & CEFR Level**: Tracks progress from A1 to C2.
- **Offline Fallback Engine**: If no API key is set, an offline NLP heuristic analyzer ensures the application remains 100% functional.

### 📊 3. Interactive Analytics Dashboard
- **Chart.js Visualizations**: 4 interactive charts (Line score trends, Radar skill breakdown, Bar session metrics, Doughnut vocabulary distribution).
- **Streak & Minute Tracking**: Calculates daily practice streaks and total time spent speaking out loud.
- **Achievement System**: Automated unlocks for 30, 50, and 100 session milestones.

### 📚 4. Vocabulary Builder & Practice History
- **Saved Word Vault**: Save suggested vocabulary words directly from AI feedback with sample sentences and definitions.
- **Word of the Day**: Daily vocabulary expander widget on the dashboard.
- **Searchable Practice History**: Review full transcripts, audio scores, and AI recommendations for past sessions.

---

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/khannikhat4567-ops/Speak_ai_coach.git
cd Speak_ai_coach
```

### 2. Set Up Virtual Environment & Dependencies

#### Windows (PowerShell)
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

#### macOS / Linux
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Copy the example environment file and add your Google Gemini API Key:

```bash
cp SpeakAI/.env.example SpeakAI/.env
```

### 4. Run the Application
You can run the launcher directly from the repository root:
```bash
python app.py
```

Open your browser and navigate to: **`http://localhost:5000`**

---

## 🔑 Environment Setup

Edit the `SpeakAI/.env` file with your configuration:

```env
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=your_super_secret_session_key_here
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=sqlite:///instance/speakai.db
```

> **Note**: Get a free **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/). Without an API key, SpeakAI automatically falls back to an internal rule-based speech analyzer.

---

## 🛠️ Project Architecture

```
Speak_ai_coach/
├── app.py                     # Root launcher wrapper for Windows/Linux
├── requirements.txt           # Python dependencies
├── README.md                  # Main repository documentation
└── SpeakAI/                   # Core Flask Application Directory
    ├── app.py                 # Application factory & SQLite DB init
    ├── config.py              # Environment configuration loader
    ├── models.py              # SQLAlchemy DB models (User, PracticeSession, Vocabulary, etc.)
    ├── .env.example           # Template for environment variables
    ├── ai/
    │   └── gemini_coach.py    # Gemini API client & offline NLP fallback engine
    ├── routes/
    │   ├── auth.py            # User register, login, logout, profile
    │   ├── main.py            # Landing page router
    │   ├── dashboard.py       # Analytics dashboard & stats
    │   ├── practice.py        # Live speech practice session handler
    │   └── api.py             # AJAX endpoints for voice evaluation
    ├── static/
    │   ├── css/
    │   │   └── style.css      # Dark glassmorphism theme, cosmic canvas & marquee styles
    │   └── js/
    │       ├── main.js        # AOS initializer, cosmic canvas engine & touch glow controller
    │       └── practice.js    # Web Speech API mic recorder & voice visualizer
    └── templates/
        ├── base.html          # Base Jinja2 layout (AOS, FontAwesome, CSS/JS links)
        ├── landing.html       # Ultra-premium landing page
        ├── dashboard.html     # Analytics dashboard with Chart.js
        ├── practice.html      # AI Speaking practice interface
        ├── history.html       # Searchable session history modal
        └── vocabulary.html    # Saved vocabulary word bank
```

---

## 🧰 Technology Stack

- **Backend**: Python 3.10+, Flask 3.0, SQLAlchemy, Flask-Login, Flask-Bcrypt
- **AI & NLP**: Google Gemini 2.0 API (`google-generativeai`), Regex NLP heuristics fallback
- **Frontend**: HTML5, Vanilla JavaScript (ES6+), Vanilla CSS (Custom Design Tokens)
- **Animations & Effects**: AOS (Animate On Scroll), HTML5 Canvas Engine, CSS `@keyframes` Marquees
- **Audio & Speech**: Web Speech API (`webkitSpeechRecognition`), Web Audio API Waveforms
- **Charts & Data**: Chart.js 4.0

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
  <sub>Built with ❤️ by Nikhat using Flask, Google Gemini AI, and Modern CSS Glassmorphism</sub>
</div>
