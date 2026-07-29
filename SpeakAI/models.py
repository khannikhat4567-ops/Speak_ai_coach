from datetime import datetime, date
from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from flask_bcrypt import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(UserMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    avatar_seed = db.Column(db.String(50), default="speaker")
    native_language = db.Column(db.String(60), default="Not specified")
    target_cefr = db.Column(db.String(10), default="B2")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # streak tracking
    current_streak = db.Column(db.Integer, default=0)
    longest_streak = db.Column(db.Integer, default=0)
    last_practice_date = db.Column(db.Date, nullable=True)

    is_admin = db.Column(db.Boolean, default=False)

    sessions = db.relationship("PracticeSession", backref="user", lazy="dynamic",
                                cascade="all, delete-orphan")
    vocab_words = db.relationship("VocabularyWord", backref="user", lazy="dynamic",
                                   cascade="all, delete-orphan")
    achievements = db.relationship("Achievement", backref="user", lazy="dynamic",
                                    cascade="all, delete-orphan")
    certificates = db.relationship("Certificate", backref="user", lazy="dynamic",
                                    cascade="all, delete-orphan")

    def set_password(self, raw_password):
        self.password_hash = generate_password_hash(raw_password).decode("utf-8")

    def check_password(self, raw_password):
        return check_password_hash(self.password_hash, raw_password)

    def update_streak(self):
        """Call once per completed practice session."""
        today = date.today()
        if self.last_practice_date == today:
            return  # already counted today
        if self.last_practice_date and (today - self.last_practice_date).days == 1:
            self.current_streak += 1
        else:
            self.current_streak = 1
        self.longest_streak = max(self.longest_streak, self.current_streak)
        self.last_practice_date = today

    def session_count(self):
        return self.sessions.count()

    def average_scores(self):
        rows = self.sessions.all()
        if not rows:
            return dict(grammar=0, vocabulary=0, fluency=0, confidence=0, overall=0)
        n = len(rows)
        return dict(
            grammar=round(sum(r.grammar_score for r in rows) / n, 1),
            vocabulary=round(sum(r.vocabulary_score for r in rows) / n, 1),
            fluency=round(sum(r.fluency_score for r in rows) / n, 1),
            confidence=round(sum(r.confidence_score for r in rows) / n, 1),
            overall=round(sum(r.overall_score for r in rows) / n, 1),
        )

    def total_practice_minutes(self):
        return round(sum((r.duration_seconds or 0) for r in self.sessions.all()) / 60, 1)


class PracticeSession(db.Model):
    __tablename__ = "practice_sessions"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    topic = db.Column(db.String(255), nullable=False)
    transcript = db.Column(db.Text, nullable=False)
    duration_seconds = db.Column(db.Integer, default=0)

    grammar_score = db.Column(db.Float, default=0)
    vocabulary_score = db.Column(db.Float, default=0)
    fluency_score = db.Column(db.Float, default=0)
    confidence_score = db.Column(db.Float, default=0)
    overall_score = db.Column(db.Float, default=0)
    cefr_level = db.Column(db.String(10), default="B1")

    feedback_json = db.Column(db.Text)  # full structured Gemini response, JSON-encoded

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def feedback(self):
        import json
        try:
            return json.loads(self.feedback_json) if self.feedback_json else {}
        except (ValueError, TypeError):
            return {}


class VocabularyWord(db.Model):
    __tablename__ = "vocabulary_words"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    word = db.Column(db.String(120), nullable=False)
    meaning = db.Column(db.Text)
    pronunciation = db.Column(db.String(120))
    synonyms = db.Column(db.String(255))
    antonyms = db.Column(db.String(255))
    example_sentence = db.Column(db.Text)
    is_favorite = db.Column(db.Boolean, default=False)
    saved_at = db.Column(db.DateTime, default=datetime.utcnow)


class Achievement(db.Model):
    __tablename__ = "achievements"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    key = db.Column(db.String(80), nullable=False)  # e.g. "streak_7", "sessions_30"
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.String(255))
    icon = db.Column(db.String(50), default="fa-trophy")
    earned_at = db.Column(db.DateTime, default=datetime.utcnow)


class Certificate(db.Model):
    __tablename__ = "certificates"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    milestone = db.Column(db.Integer, nullable=False)  # 30 / 50 / 100
    issued_at = db.Column(db.DateTime, default=datetime.utcnow)
    file_path = db.Column(db.String(255))
