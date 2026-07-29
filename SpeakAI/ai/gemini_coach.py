"""
Gemini-powered English speaking analysis.

Calls the Google Generative Language API (Gemini) directly over HTTPS so the
project only needs `requests` as a dependency. Falls back to a rule-based
mock analysis (using TextBlob) if no API key is configured, so the app is
fully demoable without a key.
"""
import os
import json
import random
import re
import requests

GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

SYSTEM_PROMPT = """You are SpeakAI, an expert English speaking coach. You will be given a
transcript of a user speaking English (converted from speech). Analyze it and return ONLY a
valid JSON object (no markdown fences, no preamble) with EXACTLY this shape:

{
  "grammar_score": <0-100 integer>,
  "vocabulary_score": <0-100 integer>,
  "fluency_score": <0-100 integer>,
  "confidence_score": <0-100 integer>,
  "overall_score": <0-100 integer>,
  "cefr_level": "<A1|A2|B1|B2|C1|C2>",
  "grammar_mistakes": [
    {"original": "...", "corrected": "...", "explanation": "..."}
  ],
  "vocabulary_suggestions": [
    {"word": "...", "better_word": "...", "meaning": "...", "example": "..."}
  ],
  "sentence_improvements": [
    {"original": "...", "improved": "..."}
  ],
  "pronunciation_tips": [
    {"word": "...", "tip": "..."}
  ],
  "filler_words_detected": ["um", "like", ...],
  "overall_feedback": "2-3 sentence honest assessment",
  "motivational_feedback": "1-2 encouraging sentences",
  "practice_tips": ["tip 1", "tip 2", "tip 3"]
}

Be honest but encouraging. Base every score on the actual transcript content, not on a default.
Return ONLY the JSON object.
"""


def _call_gemini(transcript: str, api_key: str, model: str) -> dict:
    url = GEMINI_ENDPOINT.format(model=model) + f"?key={api_key}"
    payload = {
        "contents": [
            {"role": "user", "parts": [{"text": f"{SYSTEM_PROMPT}\n\nTranscript to analyze:\n\"\"\"\n{transcript}\n\"\"\""}]}
        ],
        "generationConfig": {"temperature": 0.4, "responseMimeType": "application/json"},
    }
    resp = requests.post(url, json=payload, timeout=30)
    resp.raise_for_status()
    data = resp.json()
    text = data["candidates"][0]["content"]["parts"][0]["text"]
    text = re.sub(r"^```(json)?|```$", "", text.strip(), flags=re.MULTILINE).strip()
    return json.loads(text)


def _mock_analysis(transcript: str) -> dict:
    """Rule-based fallback analysis so the app works without an API key."""
    words = [w for w in re.findall(r"[A-Za-z']+", transcript)]
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", transcript) if s.strip()]
    if not sentences and words:
        sentences = [transcript.strip()]
    unique_ratio = len(set(w.lower() for w in words)) / max(len(words), 1)
    avg_sentence_len = (len(words) / max(len(sentences), 1)) if sentences else 0

    fillers = ["um", "uh", "like", "you know", "sort of", "kind of", "basically", "actually"]
    lower = transcript.lower()
    fillers_found = [f for f in fillers if f in lower]

    fluency = max(20, min(95, 60 + (avg_sentence_len - 8) * 2 - len(fillers_found) * 5))
    vocabulary = max(20, min(95, unique_ratio * 100))
    grammar = max(30, min(95, 100 - len(fillers_found) * 4 - (0 if avg_sentence_len > 4 else 20)))
    confidence = max(20, min(95, (fluency + grammar) / 2))
    overall = round((fluency + vocabulary + grammar + confidence) / 4)

    cefr_bands = [(0, 30, "A1"), (30, 45, "A2"), (45, 60, "B1"), (60, 75, "B2"), (75, 90, "C1"), (90, 101, "C2")]
    cefr = next(c for lo, hi, c in cefr_bands if lo <= overall < hi)

    sample_word = max(words, key=len) if words else "practice"

    return {
        "grammar_score": round(grammar),
        "vocabulary_score": round(vocabulary),
        "fluency_score": round(fluency),
        "confidence_score": round(confidence),
        "overall_score": overall,
        "cefr_level": cefr,
        "grammar_mistakes": [],
        "vocabulary_suggestions": [
            {
                "word": sample_word,
                "better_word": sample_word,
                "meaning": "Consider varying repeated words with synonyms for richer vocabulary.",
                "example": f"Try replacing repeated words like '{sample_word}' with a synonym in your next attempt.",
            }
        ] if words else [],
        "sentence_improvements": [],
        "pronunciation_tips": [
            {"word": sample_word, "tip": "Break the word into syllables and practice each slowly before speaking at full speed."}
        ] if words else [],
        "filler_words_detected": fillers_found,
        "overall_feedback": (
            f"You spoke {len(words)} words across {len(sentences)} sentence(s). "
            f"Your vocabulary variety is {'strong' if unique_ratio > 0.6 else 'developing'}, "
            f"and your sentences average {avg_sentence_len:.1f} words."
        ),
        "motivational_feedback": random.choice([
            "Nice work — every practice session builds real fluency. Keep going!",
            "You're making progress. Consistency is the key to fluent speaking!",
            "Solid attempt! Small, regular practice sessions compound fast.",
        ]),
        "practice_tips": [
            "Record yourself daily and listen back for filler words.",
            "Read a short paragraph aloud before your practice to warm up.",
            "Try to use at least 2 new vocabulary words in every session.",
        ],
        "_mock": True,
    }


def analyze_transcript(transcript: str, api_key: str = "", model: str = "gemini-2.0-flash") -> dict:
    transcript = (transcript or "").strip()
    if not transcript:
        raise ValueError("Transcript is empty")

    api_key = api_key or os.environ.get("GEMINI_API_KEY", "")
    if api_key:
        try:
            return _call_gemini(transcript, api_key, model)
        except Exception:
            # Fall back gracefully rather than breaking the practice flow
            return _mock_analysis(transcript)
    return _mock_analysis(transcript)


TOPICS = [
    "Describe your hometown and what makes it special.",
    "Talk about your dream job and why it appeals to you.",
    "What's your favorite book and what did you learn from it?",
    "How has technology changed the way you communicate?",
    "What can individuals do to help fight climate change?",
    "Describe a memorable trip you've taken.",
    "Talk about a sport you enjoy playing or watching.",
    "How do you think artificial intelligence will change our lives?",
    "What are your goals for the next five years?",
    "Describe the education system in your country and how you'd improve it.",
    "Talk about a skill you'd like to learn and why.",
    "Describe your typical daily routine.",
    "What does a healthy work-life balance mean to you?",
    "Talk about a person who has inspired you.",
    "Describe your favorite way to spend a weekend.",
]


def random_topic() -> str:
    return random.choice(TOPICS)
