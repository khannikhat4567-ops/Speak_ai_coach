(() => {
  const micBtn = document.getElementById("micBtn");
  const micStatus = document.getElementById("micStatus");
  const waveBars = document.getElementById("waveBars");
  const timerDisplay = document.getElementById("timerDisplay");
  const transcriptBox = document.getElementById("transcriptBox");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const clearBtn = document.getElementById("clearBtn");
  const resultsCard = document.getElementById("resultsCard");
  const newTopicBtn = document.getElementById("newTopicBtn");
  const topicText = document.getElementById("topicText");
  const browserWarning = document.getElementById("browserWarning");
  const typingFallback = document.getElementById("typingFallback");
  const typingArea = document.getElementById("typingArea");

  const toggleModeBtn = document.getElementById("toggleModeBtn");
  const toggleModeText = document.getElementById("toggleModeText");

  let recognition = null;
  let isRecording = false;
  let finalTranscript = "";
  let startTime = null;
  let timerInterval = null;
  let elapsedSeconds = 0;
  let useFallbackMode = false;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Check secure context
  const isSecure = window.isSecureContext ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.protocol === "https:";

  function enableFallbackMode() {
    if (isRecording) stopRecording();
    useFallbackMode = true;
    micBtn.style.display = "none";
    micStatus.style.display = "none";
    waveBars.style.display = "none";
    timerDisplay.style.display = "none";
    transcriptBox.style.display = "none";
    typingFallback.style.display = "block";
    if (toggleModeBtn && toggleModeText) {
      toggleModeText.textContent = "Use Voice Instead";
      toggleModeBtn.querySelector("i").className = "fa-solid fa-microphone";
    }
    typingArea.focus();
    updateAnalyzeFromTyping();
  }

  function disableFallbackMode() {
    useFallbackMode = false;
    micBtn.style.display = "flex";
    micStatus.style.display = "block";
    micStatus.textContent = "Tap the mic and start speaking";
    transcriptBox.style.display = "block";
    typingFallback.style.display = "none";
    if (toggleModeBtn && toggleModeText) {
      toggleModeText.textContent = "Type Instead";
      toggleModeBtn.querySelector("i").className = "fa-solid fa-keyboard";
    }
    renderTranscript(finalTranscript);
  }

  if (toggleModeBtn) {
    toggleModeBtn.addEventListener("click", () => {
      if (useFallbackMode) disableFallbackMode();
      else enableFallbackMode();
    });
  }

  function updateAnalyzeFromTyping() {
    if (!useFallbackMode) return;
    const text = (typingArea.value || "").trim();
    analyzeBtn.disabled = text.split(/\s+/).filter(Boolean).length < 3;
  }

  if (typingArea) {
    typingArea.addEventListener("input", updateAnalyzeFromTyping);
  }

  if (!SpeechRecognition) {
    browserWarning.style.display = "block";
    browserWarning.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> ' +
      'Your browser doesn\'t support the Web Speech API. Please use <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong>.';
    enableFallbackMode();
  } else if (!isSecure) {
    browserWarning.style.display = "block";
    browserWarning.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> ' +
      'Speech recognition requires a secure connection. Please access via <strong>localhost:5000</strong> or <strong>HTTPS</strong>.';
    enableFallbackMode();
  } else {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;



    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece + " ";
        } else {
          interim += piece;
        }
      }
      renderTranscript(finalTranscript + interim);
    };

    recognition.onerror = (event) => {
      console.warn("SpeechRecognition error:", event.error, event.message);

      switch (event.error) {
        case "no-speech":
          // Silence — keep listening
          return;

        case "aborted":
          // We called stop() — expected
          return;

        case "network":
          // Chrome sends audio to Google servers — if network/VPN blocks it, immediately switch to fallback
          showToast("Speech recognition network error — Google speech service is unreachable. Switched to typing mode.", "error");
          stopRecording();
          enableFallbackMode();
          return;

        case "not-allowed":
        case "service-not-allowed":
          showToast("Microphone access denied. Please allow permission in your browser settings and reload the page.", "error");
          micStatus.textContent = "Microphone permission denied — check browser settings";
          stopRecording();
          return;

        case "audio-capture":
          showToast("No microphone detected. Please connect a microphone and try again.", "error");
          stopRecording();
          return;

        case "language-not-supported":
          showToast("English speech recognition is not supported on this device.", "error");
          stopRecording();
          enableFallbackMode();
          return;

        default:
          showToast("Speech recognition error: " + event.error, "error");
          stopRecording();
          return;
      }
    };

    recognition.onend = () => {
      if (isRecording) {
        // Browser sometimes cuts sessions — try to restart
        try {
          setTimeout(() => {
            if (isRecording) recognition.start();
          }, 300);
        } catch (e) { /* ignore */ }
      }
    };
  }

  function renderTranscript(text) {
    const trimmed = text.trim();
    transcriptBox.textContent = trimmed || "Your live transcript will appear here as you speak...";
    transcriptBox.classList.toggle("filled", !!trimmed);
    analyzeBtn.disabled = trimmed.split(/\s+/).filter(Boolean).length < 3;
  }

  async function startRecording() {
    if (!recognition) return;

    // Request microphone permission first
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop());
    } catch (err) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        showToast("Microphone access denied. Please allow microphone permission in your browser settings.", "error");
        micStatus.textContent = "Microphone permission denied";
      } else if (err.name === "NotFoundError") {
        showToast("No microphone found. Please connect a microphone and try again.", "error");
        micStatus.textContent = "No microphone detected";
      } else {
        showToast("Could not access microphone: " + err.message, "error");
        micStatus.textContent = "Microphone error";
      }
      return;
    }

    isRecording = true;
    finalTranscript = "";
    elapsedSeconds = 0;
    startTime = Date.now();

    micBtn.classList.add("recording");
    micBtn.innerHTML = '<i class="fa-solid fa-stop"></i>';
    micStatus.textContent = "Listening... speak naturally";
    waveBars.style.display = "flex";
    timerDisplay.style.display = "block";

    timerInterval = setInterval(() => {
      elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
      const m = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
      const s = String(elapsedSeconds % 60).padStart(2, "0");
      timerDisplay.textContent = `${m}:${s}`;
    }, 500);

    try {
      recognition.start();
    } catch (e) {
      console.warn("recognition.start() error:", e);
    }
  }

  function stopRecording() {
    isRecording = false;
    if (recognition) {
      try { recognition.stop(); } catch (e) { /* ignore */ }
    }
    clearInterval(timerInterval);
    micBtn.classList.remove("recording");
    micBtn.innerHTML = '<i class="fa-solid fa-microphone"></i>';
    micStatus.textContent = finalTranscript.trim()
      ? "Recording stopped — ready to analyze"
      : "Tap the mic and start speaking";
    waveBars.style.display = "none";
  }

  micBtn.addEventListener("click", () => {
    if (isRecording) stopRecording();
    else startRecording();
  });

  clearBtn.addEventListener("click", () => {
    finalTranscript = "";
    elapsedSeconds = 0;
    timerDisplay.textContent = "00:00";
    renderTranscript("");
    if (typingArea) typingArea.value = "";
    if (useFallbackMode) analyzeBtn.disabled = true;
    resultsCard.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-chart-line"></i>
        <p>Your AI feedback will appear here after you analyze a session.</p>
      </div>`;
  });

  newTopicBtn.addEventListener("click", async () => {
    try {
      const res = await fetch("/api/topic");
      const data = await res.json();
      topicText.textContent = data.topic;
    } catch (e) {
      const random = ALL_TOPICS[Math.floor(Math.random() * ALL_TOPICS.length)];
      topicText.textContent = random;
    }
  });

  analyzeBtn.addEventListener("click", async () => {
    if (isRecording) stopRecording();

    // Get transcript from either speech recognition or typing fallback
    let transcript;
    if (useFallbackMode) {
      transcript = (typingArea.value || "").trim();
    } else {
      transcript = finalTranscript.trim();
    }

    if (transcript.split(/\s+/).filter(Boolean).length < 3) {
      showToast("Please provide more text before analyzing — at least a few words.", "error");
      return;
    }

    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...';
    resultsCard.innerHTML = `<div class="empty-state"><i class="fa-solid fa-spinner fa-spin"></i><p>Gemini is analyzing your speaking...</p></div>`;

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript,
          topic: topicText.textContent,
          duration_seconds: elapsedSeconds || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      renderResults(data.analysis);

      if (data.new_achievements && data.new_achievements.length) {
        data.new_achievements.forEach((a) => showToast(`🏆 Achievement unlocked: ${a.title}`, "success"));
      }
      showToast("Analysis complete!", "success");
    } catch (err) {
      resultsCard.innerHTML = `<div class="empty-state"><i class="fa-solid fa-triangle-exclamation"></i><p>${err.message}</p></div>`;
      showToast(err.message, "error");
    } finally {
      analyzeBtn.disabled = false;
      analyzeBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Analyze My Speaking';
    }
  });

  function scoreRing(label, value, color) {
    const radius = 26;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    return `
      <div class="score-item">
        <div class="circle-wrap">
          <svg width="64" height="64">
            <circle class="circle-bg" cx="32" cy="32" r="${radius}" stroke-width="6" fill="none"></circle>
            <circle class="circle-fg" cx="32" cy="32" r="${radius}" stroke-width="6" fill="none"
              stroke="${color}" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"></circle>
          </svg>
          <div class="val">${Math.round(value)}</div>
        </div>
        <div class="lbl">${label}</div>
      </div>`;
  }

  function renderResults(a) {
    let html = `
      <div class="result-score-ring">
        ${scoreRing("Grammar", a.grammar_score, "#6366f1")}
        ${scoreRing("Vocabulary", a.vocabulary_score, "#a855f7")}
        ${scoreRing("Fluency", a.fluency_score, "#22d3ee")}
        ${scoreRing("Confidence", a.confidence_score, "#34d399")}
      </div>
      <div style="text-align:center;">
        <span class="filler-chip" style="background:rgba(99,102,241,0.12); color:var(--primary); font-weight:700;">
          Overall ${Math.round(a.overall_score)} · CEFR ${a.cefr_level || "-"}
        </span>
      </div>
      <div class="feedback-block">
        <h4><i class="fa-solid fa-comment-dots"></i> Overall Feedback</h4>
        <p style="font-size:0.88rem; color:var(--text-dim); line-height:1.6;">${escapeHtml(a.overall_feedback || "")}</p>
        <p style="font-size:0.85rem; color:var(--success); margin-top:8px;">${escapeHtml(a.motivational_feedback || "")}</p>
      </div>`;

    if (a.grammar_mistakes && a.grammar_mistakes.length) {
      html += `<div class="feedback-block"><h4><i class="fa-solid fa-spell-check"></i> Grammar Corrections</h4>`;
      a.grammar_mistakes.forEach((m) => {
        html += `<div class="mistake-item">
          <div class="orig">${escapeHtml(m.original || "")}</div>
          <div class="corr">${escapeHtml(m.corrected || "")}</div>
          <div class="why">${escapeHtml(m.explanation || "")}</div>
        </div>`;
      });
      html += `</div>`;
    }

    if (a.vocabulary_suggestions && a.vocabulary_suggestions.length) {
      html += `<div class="feedback-block"><h4><i class="fa-solid fa-book"></i> Vocabulary Suggestions</h4>`;
      a.vocabulary_suggestions.forEach((v, idx) => {
        html += `<div class="vocab-item">
          <strong>${escapeHtml(v.word || "")}</strong> → <strong style="color:var(--secondary);">${escapeHtml(v.better_word || "")}</strong>
          <div style="color:var(--text-faint); font-size:0.78rem; margin-top:4px;">${escapeHtml(v.meaning || "")}</div>
          <button class="btn btn-ghost btn-sm" style="margin-top:8px; padding:4px 12px; font-size:0.75rem;" onclick='saveVocab(${JSON.stringify(v).replace(/'/g, "&apos;")})'>
            <i class="fa-solid fa-bookmark"></i> Save word
          </button>
        </div>`;
      });
      html += `</div>`;
    }

    if (a.filler_words_detected && a.filler_words_detected.length) {
      html += `<div class="feedback-block"><h4><i class="fa-solid fa-ellipsis"></i> Filler Words Detected</h4><div>`;
      a.filler_words_detected.forEach((f) => (html += `<span class="filler-chip">${escapeHtml(f)}</span>`));
      html += `</div></div>`;
    }

    if (a.practice_tips && a.practice_tips.length) {
      html += `<div class="feedback-block"><h4><i class="fa-solid fa-lightbulb"></i> Practice Tips</h4>
        <ul class="tip-list">${a.practice_tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
      </div>`;
    }

    resultsCard.innerHTML = html;
  }

  window.saveVocab = async function (v) {
    try {
      const res = await fetch("/api/vocabulary/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: v.better_word || v.word,
          meaning: v.meaning,
          example_sentence: v.example,
        }),
      });
      if (!res.ok) throw new Error("Could not save word");
      showToast(`Saved "${v.better_word || v.word}" to your vocabulary list`, "success");
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
})();
