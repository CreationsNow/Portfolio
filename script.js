const prefersReducedMotion = matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isTouchDevice = matchMedia("(hover: none)").matches;

const hero = document.querySelector(".hero");
const canvas = document.getElementById("starfield");

if (hero && canvas) {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];

  const pointer = { x: null, y: null, vx: 0, vy: 0, lastX: null, lastY: null };
  const STAR_COLORS = ["#fffcf8", "#f3e5eb", "#e6cbd6", "#d8a9bb"];

  function createStars() {
    const count = Math.min(
      240,
      Math.max(90, Math.floor((width * height) / 4800)),
    );
    stars = Array.from({ length: count }, () => {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const isSparkle = Math.random() < 0.34;
      return {
        x,
        y,
        homeX: x,
        homeY: y,
        vx: 0,
        vy: 0,
        radius: isSparkle
          ? Math.random() * 1.8 + 1.4
          : Math.random() * 1.6 + 0.9,
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.035 + 0.015,
        isSparkle,
      };
    });
  }

  function resize() {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
  }

  function drawStar(star, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = star.color;
    ctx.translate(star.x, star.y);

    if (star.isSparkle) {
      const outer = star.radius * 3.8;
      const inner = star.radius * 0.65;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
        ctx.lineTo(
          Math.cos(angle + Math.PI / 4) * inner,
          Math.sin(angle + Math.PI / 4) * inner,
        );
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    const influenceRadius = 150;

    for (const star of stars) {
      star.phase += star.twinkleSpeed;
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(star.phase));

      if (!prefersReducedMotion) {
        if (pointer.x !== null && pointer.y !== null) {
          const dx = star.x - pointer.x;
          const dy = star.y - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < influenceRadius && dist > 0.001) {
            const falloff = 1 - dist / influenceRadius;
            const push = falloff * 1.45;
            star.vx += (dx / dist) * push + pointer.vx * falloff * 0.12;
            star.vy += (dy / dist) * push + pointer.vy * falloff * 0.12;
          }
        }

        star.vx += (star.homeX - star.x) * 0.015;
        star.vy += (star.homeY - star.y) * 0.015;
        star.vx *= 0.89;
        star.vy *= 0.89;

        star.x += star.vx;
        star.y += star.vy;
      }

      drawStar(star, twinkle);
    }

    pointer.vx *= 0.84;
    pointer.vy *= 0.84;

    if (!prefersReducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  window.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!inside) {
      pointer.x = null;
      pointer.y = null;
      pointer.lastX = null;
      pointer.lastY = null;
      return;
    }

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (pointer.lastX !== null && pointer.lastY !== null) {
      pointer.vx = Math.max(-32, Math.min(32, x - pointer.lastX));
      pointer.vy = Math.max(-32, Math.min(32, y - pointer.lastY));
    }

    pointer.x = x;
    pointer.y = y;
    pointer.lastX = x;
    pointer.lastY = y;
  });

  window.addEventListener("resize", resize);
  resize();
  animate();
}

function setupCards(cardSelector, triggerSelector) {
  const cards = document.querySelectorAll(cardSelector);

  function syncStates() {
    cards.forEach((card) => {
      const expanded =
        card.classList.contains("is-open") ||
        card.classList.contains("is-active");
      card
        .querySelector(triggerSelector)
        .setAttribute("aria-expanded", String(expanded));
    });
  }

  cards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (isTouchDevice) return;
      cards.forEach((other) => other.classList.remove("is-open"));
      card.classList.add("is-open");
      syncStates();
    });

    card.addEventListener("mouseleave", () => {
      if (isTouchDevice) return;
      card.classList.remove("is-open");
      syncStates();
    });

    card.querySelector(triggerSelector).addEventListener("click", () => {
      const wasActive = card.classList.contains("is-active");
      cards.forEach((other) => other.classList.remove("is-active"));
      if (!wasActive) card.classList.add("is-active");
      syncStates();
    });
  });
}

setupCards(".hover-box", ".hover-box-trigger");
setupCards(".suunnikas-card", ".suunnikas-trigger");
