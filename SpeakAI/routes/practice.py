from flask import Blueprint, render_template, request
from flask_login import login_required, current_user
from models import VocabularyWord
from ai.gemini_coach import random_topic, TOPICS

practice_bp = Blueprint("practice", __name__)


@practice_bp.route("/practice")
@login_required
def speak():
    topic = request.args.get("topic") or random_topic()
    return render_template("practice.html", topic=topic, all_topics=TOPICS)


@practice_bp.route("/history")
@login_required
def history():
    from models import PracticeSession

    q = request.args.get("q", "").strip()
    query = PracticeSession.query.filter_by(user_id=current_user.id)
    if q:
        like = f"%{q}%"
        query = query.filter(
            (PracticeSession.topic.ilike(like)) | (PracticeSession.transcript.ilike(like))
        )
    sessions = query.order_by(PracticeSession.created_at.desc()).all()

    return render_template("history.html", sessions=sessions, query=q)


@practice_bp.route("/vocabulary")
@login_required
def vocabulary():
    words = current_user.vocab_words.order_by(VocabularyWord.saved_at.desc()).all()
    word_of_day = words[0] if words else None
    return render_template("vocabulary.html", words=words, word_of_day=word_of_day)
