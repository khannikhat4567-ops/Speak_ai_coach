# SpeakAI — AI English Speaking Coach

A Flask-based AI speaking coach with a dark-glassmorphism SaaS interface.

## Quick start

```bash
cd SpeakAI
python -m venv venv
```

If you are already in the outer `SpeakAI (1)` folder, you can instead run
`python app.py`; the repository-root launcher starts the nested application.

On Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python app.py
```

On macOS/Linux:

```bash
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python app.py
```

Visit http://localhost:5000

## Gemini API key

Get a free key at https://aistudio.google.com/apikey and put it in `.env` as `GEMINI_API_KEY`.
The application loads this file automatically at startup.
**Without a key, the app still works** — it automatically falls back to a rule-based analysis
(word variety, sentence length, filler-word detection) so you can demo the full flow immediately.

## What's fully built and working

- Landing page (hero, features, how-it-works, testimonials, pricing, FAQ, newsletter, footer)
- Auth: register / login / logout / edit profile / change password (bcrypt-hashed passwords)
- Dashboard: streak, minutes, scores, 4 Chart.js charts (line, radar, bar, doughnut), recent
  sessions, achievements
- AI Speaking Practice: mic recording via the Web Speech API, live transcript, Gemini analysis
  (grammar/vocabulary/fluency/confidence scores, mistake corrections, vocabulary suggestions,
  filler-word detection, CEFR level, practice tips)
- Practice History: searchable list + full session detail modal
- Vocabulary Builder: save words straight from AI feedback, word-of-the-day panel
- Achievements + certificate-milestone records (30/50/100 sessions), streak tracking
- Fully responsive layout (desktop / tablet / mobile), glassmorphism theme exactly per the
  supplied palette, animated hero orb, particles, counters, scroll reveal, FAQ accordion

## Scoped down / stubbed (flagged honestly, not hidden)

These were in the original brief but would each need substantial additional work to be
production-grade, so they're intentionally left as clear next steps rather than built shallow:

- **Admin panel** (user management, global analytics) — not built. The `User.is_admin` flag
  and all underlying data already exist, so an admin blueprint can be added on top.
- **PDF certificate downloads** — `Certificate` rows are created automatically at 30/50/100
  sessions, but there's no PDF generation/download route yet.
- **AI Conversation Mode** (multi-turn chatbot practice) — not built; the single-turn "Speaking
  Practice" flow is fully working and could be extended into a chat loop.
- **Whisper / audio-file speech-to-text** — the app uses the browser's built-in Web Speech API
  (works great in Chrome/Edge); server-side Whisper transcription isn't wired up.
- **LanguageTool / spaCy** — Gemini alone handles grammar/vocabulary analysis; these libraries
  weren't added since Gemini's structured JSON output already covers that ground.

## Project structure

```
SpeakAI/
  app.py            Flask app factory
  config.py
  models.py          SQLAlchemy models (User, PracticeSession, VocabularyWord, Achievement, Certificate)
  ai/gemini_coach.py  Gemini API call + offline fallback analysis
  routes/             Blueprints: main, auth, dashboard, practice, api
  templates/          Jinja2 templates
  static/css,js/       Theme + client-side logic
```
