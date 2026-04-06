/**
 * Abdulaziz Bin Faisal — Portfolio
 * script.js — Vanilla JS, no dependencies
 */

'use strict';

/* =====================================================
   1. THEME TOGGLE
===================================================== */
(function initTheme() {
  const html   = document.documentElement;
  const btn    = document.getElementById('themeToggle');
  const STORAGE_KEY = 'abf-theme';

  /**
   * Apply theme: sets data-theme on <html> and updates aria-label.
   * @param {'dark'|'light'} theme
   */
  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  // Determine initial theme: localStorage → prefers-color-scheme → dark
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    applyTheme(stored);
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }

  if (btn) {
    btn.addEventListener('click', function () {
      const current = html.getAttribute('data-theme') || 'dark';
      const next    = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(STORAGE_KEY, next);
    });
  }
})();


/* =====================================================
   2. MOBILE NAVIGATION
===================================================== */
(function initMobileNav() {
  const hamburger = document.getElementById('navHamburger');
  const menu      = document.getElementById('navMenu');

  if (!hamburger || !menu) return;

  function openMenu() {
    menu.classList.add('nav__menu--open');
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    menu.classList.remove('nav__menu--open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', function () {
    const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    isOpen ? closeMenu() : openMenu();
  });

  // Close on nav link click
  menu.querySelectorAll('.nav__link').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Close on outside click
  document.addEventListener('click', function (e) {
    const navHeader = document.querySelector('.nav-header');
    if (navHeader && !navHeader.contains(e.target)) {
      closeMenu();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
})();


/* =====================================================
   3. TYPING EFFECT (HERO TAGLINE)
===================================================== */
(function initTypingEffect() {
  const target    = document.getElementById('typingText');
  if (!target) return;

  // Respect reduced motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.textContent = 'Backend Engineer';
    return;
  }

  const strings      = ['Backend Engineer', 'API Architect', 'Problem Solver', 'Competitive Programmer'];
  let   strIndex     = 0;
  let   charIndex    = 0;
  let   isDeleting   = false;
  let   isPausing    = false;

  const TYPE_SPEED   = 80;    // ms per character typed
  const DELETE_SPEED = 40;    // ms per character deleted
  const PAUSE_END    = 1800;  // ms pause at end of word
  const PAUSE_START  = 300;   // ms pause before typing new word

  function tick() {
    const currentStr = strings[strIndex];

    if (isPausing) {
      isPausing = false;
      setTimeout(tick, isDeleting ? PAUSE_START : PAUSE_END);
      return;
    }

    if (!isDeleting) {
      // Typing
      charIndex++;
      target.textContent = currentStr.slice(0, charIndex);

      if (charIndex === currentStr.length) {
        // Finished typing — pause then start deleting
        isDeleting = true;
        isPausing  = true;
        setTimeout(tick, PAUSE_END);
        return;
      }
    } else {
      // Deleting
      charIndex--;
      target.textContent = currentStr.slice(0, charIndex);

      if (charIndex === 0) {
        // Finished deleting — move to next string
        isDeleting = false;
        isPausing  = true;
        strIndex   = (strIndex + 1) % strings.length;
        setTimeout(tick, PAUSE_START);
        return;
      }
    }

    setTimeout(tick, isDeleting ? DELETE_SPEED : TYPE_SPEED);
  }

  // Start after hero animations settle
  setTimeout(tick, 1400);
})();


/* =====================================================
   4. MATRIX RAIN CANVAS
===================================================== */
(function initMatrixRain() {
  const canvas = document.getElementById('matrixCanvas');
  if (!canvas) return;

  // Skip animation entirely on reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.style.display = 'none';
    return;
  }

  const ctx  = canvas.getContext('2d');
  const FONT_SIZE  = 14;
  const OPACITY    = 0.035;   // very faint — background texture only
  const CHAR_POOL  = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ{}[]<>/\\|;:'.split('');

  let columns  = 0;
  let drops    = [];
  let rafId    = null;
  let lastTime = 0;
  const FRAME_INTERVAL = 60; // ~16 fps for perf

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    columns = Math.floor(canvas.width / FONT_SIZE);
    drops = Array.from({ length: columns }, function () {
      return Math.floor(Math.random() * -40); // start above canvas
    });
  }

  function draw(timestamp) {
    rafId = requestAnimationFrame(draw);

    if (timestamp - lastTime < FRAME_INTERVAL) return;
    lastTime = timestamp;

    // Semi-transparent background — creates the fade trail
    ctx.fillStyle = 'rgba(13, 17, 23, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = `rgba(0, 230, 118, ${OPACITY})`;
    ctx.font = `${FONT_SIZE}px 'Fira Code', monospace`;

    for (let i = 0; i < drops.length; i++) {
      const char = CHAR_POOL[Math.floor(Math.random() * CHAR_POOL.length)];
      ctx.fillText(char, i * FONT_SIZE, drops[i] * FONT_SIZE);

      // Reset drop when it goes past the canvas or randomly
      if (drops[i] * FONT_SIZE > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }

  function start() {
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(draw);
    }
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // Handle visibility change — pause when tab is hidden
  document.addEventListener('visibilitychange', function () {
    document.hidden ? stop() : start();
  });

  // Debounced resize
  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      stop();
      resize();
      start();
    }, 200);
  });

  resize();
  start();
})();


/* =====================================================
   5. SCROLL REVEAL (INTERSECTION OBSERVER)
===================================================== */
(function initScrollReveal() {
  // If reduced motion is on, make all reveal elements visible immediately
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('active');
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // animate only once
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(function (el) {
    observer.observe(el);
  });
})();


/* =====================================================
   6. ACTIVE NAV HIGHLIGHT (INTERSECTION OBSERVER)
===================================================== */
(function initActiveNav() {
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('main section[id]');

  if (!navLinks.length || !sections.length) return;

  const NAV_HEIGHT = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '64',
    10
  );

  function setActive(id) {
    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (href === '#' + id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    {
      rootMargin: `-${NAV_HEIGHT}px 0px -60% 0px`,
      threshold: 0
    }
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
})();


/* =====================================================
   7. SMOOTH SCROLL WITH NAV OFFSET
===================================================== */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const NAV_HEIGHT = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '64',
        10
      );

      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });
})();


/* =====================================================
   8. DYNAMIC COPYRIGHT YEAR
===================================================== */
(function initFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();
