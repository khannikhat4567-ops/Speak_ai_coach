import json
from flask import Blueprint, request, jsonify, current_app
from flask_login import login_required, current_user
from models import db, PracticeSession, Achievement, VocabularyWord, Certificate
from ai.gemini_coach import analyze_transcript, random_topic

api_bp = Blueprint("api", __name__, url_prefix="/api")


@api_bp.route("/topic")
@login_required
def get_topic():
    return jsonify(topic=random_topic())


@api_bp.route("/analyze", methods=["POST"])
@login_required
def analyze():
    data = request.get_json(silent=True) or {}
    transcript = (data.get("transcript") or "").strip()
    topic = (data.get("topic") or "Free practice").strip()
    try:
        duration_seconds = max(0, int(data.get("duration_seconds") or 0))
    except (TypeError, ValueError):
        return jsonify(error="Duration must be a whole number of seconds."), 400

    if not transcript or len(transcript.split()) < 3:
        return jsonify(error="Please speak a bit more before analyzing — at least a few words."), 400

    try:
        result = analyze_transcript(
            transcript,
            api_key=current_app.config.get("GEMINI_API_KEY", ""),
            model=current_app.config.get("GEMINI_MODEL", "gemini-2.0-flash"),
        )
    except Exception as exc:
        return jsonify(error=f"Analysis failed: {exc}"), 500

    session = PracticeSession(
        user_id=current_user.id,
        topic=topic,
        transcript=transcript,
        duration_seconds=duration_seconds,
        grammar_score=result.get("grammar_score", 0),
        vocabulary_score=result.get("vocabulary_score", 0),
        fluency_score=result.get("fluency_score", 0),
        confidence_score=result.get("confidence_score", 0),
        overall_score=result.get("overall_score", 0),
        cefr_level=result.get("cefr_level", "B1"),
        feedback_json=json.dumps(result),
    )
    db.session.add(session)

    current_user.update_streak()
    new_achievements = _check_achievements(current_user)

    db.session.commit()

    return jsonify(
        session_id=session.id,
        analysis=result,
        streak=current_user.current_streak,
        new_achievements=[{"title": a.title, "description": a.description, "icon": a.icon} for a in new_achievements],
    )


def _check_achievements(user):
    """Award milestone achievements/certificates. Returns list of newly-earned Achievement objects."""
    earned_keys = {a.key for a in user.achievements.all()}
    newly_earned = []

    # SQLAlchemy flushes the pending session before this count query, so the
    # just-created session is already included.
    count = user.session_count()

    session_milestones = {
        5: ("First Steps", "Completed 5 practice sessions.", "fa-shoe-prints"),
        10: ("Getting Warmed Up", "Completed 10 practice sessions.", "fa-fire"),
        30: ("Committed Speaker", "Completed 30 practice sessions.", "fa-medal"),
        50: ("Fluency Builder", "Completed 50 practice sessions.", "fa-award"),
        100: ("Speaking Master", "Completed 100 practice sessions.", "fa-crown"),
    }
    for milestone, (title, desc, icon) in session_milestones.items():
        key = f"sessions_{milestone}"
        if count >= milestone and key not in earned_keys:
            a = Achievement(user_id=user.id, key=key, title=title, description=desc, icon=icon)
            db.session.add(a)
            newly_earned.append(a)

    streak_milestones = {
        3: ("On a Roll", "3-day practice streak.", "fa-bolt"),
        7: ("Week Warrior", "7-day practice streak.", "fa-calendar-check"),
        30: ("Unstoppable", "30-day practice streak.", "fa-star"),
    }
    for milestone, (title, desc, icon) in streak_milestones.items():
        key = f"streak_{milestone}"
        if user.current_streak >= milestone and key not in earned_keys:
            a = Achievement(user_id=user.id, key=key, title=title, description=desc, icon=icon)
            db.session.add(a)
            newly_earned.append(a)

    for milestone in current_app.config.get("SESSIONS_PER_CERTIFICATE_MILESTONES", [30, 50, 100]):
        if count >= milestone and not Certificate.query.filter_by(user_id=user.id, milestone=milestone).first():
            db.session.add(Certificate(user_id=user.id, milestone=milestone))

    return newly_earned


@api_bp.route("/vocabulary/save", methods=["POST"])
@login_required
def save_vocabulary():
    data = request.get_json(silent=True) or {}
    word = (data.get("word") or "").strip()
    if not word:
        return jsonify(error="Word is required"), 400

    entry = VocabularyWord(
        user_id=current_user.id,
        word=word,
        meaning=data.get("meaning", ""),
        pronunciation=data.get("pronunciation", ""),
        synonyms=data.get("synonyms", ""),
        antonyms=data.get("antonyms", ""),
        example_sentence=data.get("example_sentence", ""),
        is_favorite=True,
    )
    db.session.add(entry)
    db.session.commit()
    return jsonify(success=True, id=entry.id)


@api_bp.route("/vocabulary/<int:word_id>", methods=["DELETE"])
@login_required
def delete_vocabulary(word_id):
    entry = VocabularyWord.query.filter_by(id=word_id, user_id=current_user.id).first()
    if not entry:
        return jsonify(error="Not found"), 404
    db.session.delete(entry)
    db.session.commit()
    return jsonify(success=True)


@api_bp.route("/session/<int:session_id>")
@login_required
def get_session(session_id):
    s = PracticeSession.query.filter_by(id=session_id, user_id=current_user.id).first()
    if not s:
        return jsonify(error="Not found"), 404
    return jsonify(
        id=s.id, topic=s.topic, transcript=s.transcript,
        created_at=s.created_at.strftime("%b %d, %Y %I:%M %p"),
        scores=dict(grammar=s.grammar_score, vocabulary=s.vocabulary_score,
                    fluency=s.fluency_score, confidence=s.confidence_score,
                    overall=s.overall_score, cefr=s.cefr_level),
        feedback=s.feedback(),
    )
