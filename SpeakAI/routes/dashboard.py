from datetime import date, timedelta
from flask import Blueprint, render_template
from flask_login import login_required, current_user
from models import PracticeSession, Achievement

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/dashboard")
@login_required
def index():
    sessions = current_user.sessions.order_by("created_at").all()
    averages = current_user.average_scores()

    # last 7 days practice minutes for the bar chart
    today = date.today()
    last_7_days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    daily_minutes = []
    for d in last_7_days:
        total = sum(
            (s.duration_seconds or 0) for s in sessions
            if s.created_at.date() == d
        )
        daily_minutes.append(round(total / 60, 1))

    # line chart: overall score trend (last 10 sessions)
    recent = sessions[-10:]
    trend_labels = [s.created_at.strftime("%b %d") for s in recent]
    trend_scores = [s.overall_score for s in recent]

    recent_sessions = current_user.sessions.order_by(
        PracticeSession.created_at.desc()
    ).limit(5).all()

    return render_template(
        "dashboard.html",
        averages=averages,
        daily_labels=[d.strftime("%a") for d in last_7_days],
        daily_minutes=daily_minutes,
        trend_labels=trend_labels,
        trend_scores=trend_scores,
        recent_sessions=recent_sessions,
        session_count=current_user.session_count(),
        total_minutes=current_user.total_practice_minutes(),
        achievements=current_user.achievements.order_by(
            Achievement.earned_at.desc()
        ).limit(6).all(),
    )
