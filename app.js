/* ============================================
   MEE – Minecraft Education Edition
   app.js
   ============================================ */

// ── 1. MINECRAFT BLOCK CANVAS ANIMATION ──────────────────────────────────────
(function initBlockCanvas() {
  const canvas = document.getElementById('blockCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const COLORS = [
    '#5ca018', '#3e7010', '#8bc34a',  // greens (grass)
    '#8B5E3C', '#6b4423', '#a07050',  // browns (dirt)
    '#0078d4', '#005a9e', '#4da3e8',  // blues (water/sky)
    '#c8c8c8', '#a8a8a8', '#888888',  // grays (stone)
    '#e8820c', '#c06010',             // orange (lava)
  ];

  const BLOCK_SIZE = 32;
  let blocks = [];
  let animFrame;

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    generateBlocks();
  }

  function generateBlocks() {
    blocks = [];
    const cols = Math.ceil(canvas.width  / BLOCK_SIZE) + 2;
    const rows = Math.ceil(canvas.height / BLOCK_SIZE) + 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < 0.55) {
          blocks.push({
            x:     c * BLOCK_SIZE - BLOCK_SIZE,
            y:     r * BLOCK_SIZE - BLOCK_SIZE,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            alpha: Math.random() * 0.55 + 0.1,
            vy:    (Math.random() * 0.3 + 0.05) * (Math.random() < 0.5 ? 1 : -1),
            vx:    (Math.random() * 0.15) * (Math.random() < 0.5 ? 1 : -1),
          });
        }
      }
    }
  }

  function drawBlock(b) {
    ctx.globalAlpha = b.alpha;
    ctx.fillStyle   = b.color;
    ctx.fillRect(b.x, b.y, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
    // highlight top-left edge
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(b.x, b.y, BLOCK_SIZE - 2, 4);
    ctx.fillRect(b.x, b.y, 4, BLOCK_SIZE - 2);
    // shadow bottom-right edge
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(b.x, b.y + BLOCK_SIZE - 6, BLOCK_SIZE - 2, 4);
    ctx.fillRect(b.x + BLOCK_SIZE - 6, b.y, 4, BLOCK_SIZE - 2);
    ctx.globalAlpha = 1;
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    blocks.forEach(b => {
      b.y += b.vy;
      b.x += b.vx;
      // wrap vertically
      if (b.y > canvas.height + BLOCK_SIZE) b.y = -BLOCK_SIZE * 2;
      if (b.y < -BLOCK_SIZE * 2)            b.y = canvas.height + BLOCK_SIZE;
      // wrap horizontally
      if (b.x > canvas.width + BLOCK_SIZE)  b.x = -BLOCK_SIZE * 2;
      if (b.x < -BLOCK_SIZE * 2)            b.x = canvas.width + BLOCK_SIZE;
      drawBlock(b);
    });
    animFrame = requestAnimationFrame(animate);
  }

  // init
  resize();
  animate();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
})();


// ── 2. SCROLL-TRIGGERED FEATURE CARD ANIMATION ───────────────────────────────
(function initFeatureReveal() {
  const cards = document.querySelectorAll('.feature-card');
  if (!cards.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const idx = parseInt(entry.target.dataset.index || '0', 10);
          setTimeout(() => entry.target.classList.add('visible'), idx * 100);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  cards.forEach(card => io.observe(card));
})();


// ── 3. STAT COUNTER ANIMATION ────────────────────────────────────────────────
(function initCounters() {
  const numbers = document.querySelectorAll('.stat-number[data-target]');
  if (!numbers.length) return;

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start    = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  numbers.forEach(n => io.observe(n));
})();


// ── 4. BACK-TO-TOP BUTTON ────────────────────────────────────────────────────
(function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


// ── 5. MOBILE NAV TOGGLE ─────────────────────────────────────────────────────
(function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav    = document.querySelector('.main-nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    nav.classList.toggle('open');
    toggle.setAttribute('aria-label', nav.classList.contains('open') ? '메뉴 닫기' : '메뉴 열기');
  });

  // close on link click
  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => nav.classList.remove('open'));
  });
})();


// ── 6. HEADER SHADOW ON SCROLL ───────────────────────────────────────────────
(function initHeaderShadow() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 10
      ? '0 2px 16px rgba(0,0,0,0.10)'
      : 'none';
  }, { passive: true });
})();


// ── 7. ACTIVE NAV LINK HIGHLIGHT ─────────────────────────────────────────────
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.main-nav a[href^="#"]');
  if (!sections.length || !links.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.style.color = '');
          const active = document.querySelector(`.main-nav a[href="#${entry.target.id}"]`);
          if (active) active.style.color = 'var(--green)';
        }
      });
    },
    { rootMargin: '-40% 0px -40% 0px' }
  );

  sections.forEach(s => io.observe(s));
})();
