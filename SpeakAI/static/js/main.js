// ===== Toast Notifications =====
function showToast(message, category = "success") {
  const wrap = document.getElementById("toastWrap");
  if (!wrap) return;
  const toast = document.createElement("div");
  toast.className = `toast glass-card alert-${category === "error" ? "error" : "success"}`;
  toast.innerHTML = `<i class="fa-solid ${category === "error" ? "fa-circle-exclamation" : "fa-circle-check"}"></i> ${message}`;
  wrap.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(30px) scale(0.95)";
    toast.style.transition = "all .35s cubic-bezier(0.16, 1, 0.3, 1)";
    setTimeout(() => toast.remove(), 350);
  }, 4200);
}

// ===== Cosmic HTML5 Canvas Engine (Stars, Explosions & Meteor Trails) =====
function initCosmicCanvas() {
  const canvas = document.getElementById("cosmicCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Cosmic Stars
  const stars = [];
  const starCount = Math.floor((width * height) / 12000);
  const colors = ["#8b5cf6", "#ec4899", "#06b6d4", "#6366f1", "#ffffff", "#fbbf24"];

  for (let i = 0; i < starCount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.8 + 0.2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
      direction: Math.random() > 0.5 ? 1 : -1,
    });
  }

  // Meteor Energy Trails (Image 2 style)
  const meteors = [];
  function createMeteor() {
    return {
      x: Math.random() * width * 1.2 - width * 0.1,
      y: Math.random() * (height * 0.4),
      length: Math.random() * 160 + 80,
      speed: Math.random() * 8 + 5,
      angle: (Math.random() * 20 + 25) * (Math.PI / 180),
      size: Math.random() * 2.5 + 1.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      opacity: Math.random() * 0.9 + 0.3,
    };
  }

  for (let i = 0; i < 6; i++) {
    meteors.push(createMeteor());
  }

  // Interactive Cursor Burst Particles (Image 1 style explosion)
  const burstParticles = [];
  const addBurst = (x, y) => {
    for (let k = 0; k < 3; k++) {
      burstParticles.push({
        x: x,
        y: y + window.scrollY,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4 - 1,
        size: Math.random() * 3.5 + 1.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: Math.random() * 0.03 + 0.015,
      });
    }
  };

  window.addEventListener("mousemove", (e) => {
    if (Math.random() > 0.3) return;
    addBurst(e.clientX, e.clientY);
  });

  window.addEventListener("touchstart", (e) => {
    if (e.touches && e.touches[0]) {
      addBurst(e.touches[0].clientX, e.touches[0].clientY);
    }
  });

  // Render Loop
  function render() {
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Twinkling Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.alpha += s.twinkleSpeed * s.direction;
      if (s.alpha >= 0.95) s.direction = -1;
      if (s.alpha <= 0.15) s.direction = 1;

      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.shadowBlur = s.radius > 1.2 ? 10 : 0;
      ctx.shadowColor = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Draw Shooting Meteor Energy Streaks
    for (let i = 0; i < meteors.length; i++) {
      const m = meteors[i];
      const tailX = m.x - Math.cos(m.angle) * m.length;
      const tailY = m.y - Math.sin(m.angle) * m.length;

      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, m.color);
      grad.addColorStop(0.3, m.color);
      grad.addColorStop(1, "transparent");

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = m.size;
      ctx.lineCap = "round";
      ctx.shadowBlur = 15;
      ctx.shadowColor = m.color;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      // Meteor Head Glow
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Move meteor
      m.x += Math.cos(m.angle) * m.speed;
      m.y += Math.sin(m.angle) * m.speed;

      if (m.x > width + 200 || m.y > height + 200) {
        meteors[i] = createMeteor();
      }
    }

    // 3. Draw Burst Particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y - window.scrollY, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  render();
}

// ===== Interactive Card Touch & Hover Glow Controller =====
function initCardTouchGlow() {
  const cards = document.querySelectorAll(
    ".glass-card, .feature-card, .stat-card, .testimonial-card, .price-card, .step-card, .demo-card, .faq-item, .cta-box"
  );

  cards.forEach((card) => {
    // Create inner touch spot ripple element if missing
    let ripple = card.querySelector(".card-touch-ripple");
    if (!ripple) {
      ripple = document.createElement("div");
      ripple.className = "card-touch-ripple";
      card.appendChild(ripple);
    }

    const triggerGlow = (e) => {
      const rect = card.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      if (clientX && clientY) {
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        ripple.style.left = x + "px";
        ripple.style.top = y + "px";
      }

      card.classList.add("touch-glow");
    };

    const removeGlow = () => {
      setTimeout(() => {
        card.classList.remove("touch-glow");
      }, 400);
    };

    // Touch events
    card.addEventListener("touchstart", (e) => {
      triggerGlow(e);
    }, { passive: true });

    card.addEventListener("touchend", removeGlow, { passive: true });
    card.addEventListener("touchcancel", removeGlow, { passive: true });

    // Mouse events
    card.addEventListener("mouseenter", triggerGlow);
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      ripple.style.left = x + "px";
      ripple.style.top = y + "px";
    });
    card.addEventListener("mouseleave", removeGlow);
    card.addEventListener("click", (e) => {
      triggerGlow(e);
      removeGlow();
    });
  });
}

// ===== AOS Scroll Animation Initializer & Fallback =====
function initAOSAnimations() {
  // Try initializing official AOS library
  if (typeof AOS !== "undefined") {
    AOS.init({
      duration: 800,
      easing: "ease-out-cubic",
      once: false,
      mirror: true,
      offset: 30,
    });
    setTimeout(() => {
      if (AOS.refresh) AOS.refresh();
    }, 200);
  }

  // Robust IntersectionObserver Fallback ensuring ALL data-aos elements are revealed
  const revealEls = document.querySelectorAll("[data-aos]");
  if (revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("aos-animate");
            entry.target.classList.add("aos-in");
            // If once is needed or keep observed
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px 50px 0px" }
    );

    revealEls.forEach((el) => {
      // Check if already visible on load
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add("aos-animate");
        el.classList.add("aos-in");
      } else {
        io.observe(el);
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initialize AOS Scroll Animations & Fallback
  initAOSAnimations();

  // 2. Initialize Cosmic Canvas Background
  initCosmicCanvas();

  // 3. Initialize Card Touch & Hover Glow Effects
  initCardTouchGlow();

  // Flash messages
  if (window.__flashMessages) {
    window.__flashMessages.forEach(([category, msg], i) => {
      setTimeout(() => showToast(msg, category), i * 150);
    });
  }

  // User dropdown
  const avatar = document.getElementById("userAvatarBtn");
  const dropdown = document.getElementById("userDropdown");
  if (avatar && dropdown) {
    avatar.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdown.classList.toggle("open");
    });
    document.addEventListener("click", () => dropdown.classList.remove("open"));
  }

  // Landing mobile nav
  const heroNavToggle = document.getElementById("heroNavToggle");
  const navLinks = document.querySelector(".nav-links");
  if (heroNavToggle && navLinks) {
    heroNavToggle.addEventListener("click", () => {
      navLinks.style.display = navLinks.style.display === "flex" ? "none" : "flex";
    });
  }

  // FAQ Accordion
  document.querySelectorAll(".faq-item").forEach((item) => {
    item.querySelector(".faq-q")?.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach((i) => i.classList.remove("open"));
      if (!wasOpen) item.classList.add("open");
    });
  });

  // Animated counters (smooth easing)
  document.querySelectorAll("[data-counter]").forEach((el) => {
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || "";
    let started = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !started) {
          started = true;
          const duration = 1400;
          const startTime = performance.now();

          function easeOutExpo(t) {
            return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          }

          function animate(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutExpo(progress);
            const current = target * easedProgress;
            el.textContent = (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
            if (progress < 1) requestAnimationFrame(animate);
          }
          requestAnimationFrame(animate);
        }
      });
    });
    io.observe(el);
  });

  // 3D Card magnetic tilt on mouse move
  document.querySelectorAll(".feature-card, .stat-card, .testimonial-card, .price-card, .demo-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-6px) scale(1.02)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // Smooth navbar background on scroll
  const navbar = document.querySelector(".navbar");
  if (navbar) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrolled = window.scrollY > 50;
          navbar.style.background = scrolled
            ? "rgba(3, 7, 18, 0.92)"
            : "rgba(3, 7, 18, 0.75)";
          navbar.style.borderBottomColor = scrolled
            ? "rgba(255,255,255,0.08)"
            : "rgba(255,255,255,0.04)";
          ticking = false;
        });
        ticking = true;
      }
    });
  }
});
