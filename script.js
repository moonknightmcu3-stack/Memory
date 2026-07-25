/* =========================================================
   IN LOVING MEMORY OF NAJIBA AHMED — SCRIPT
   Modular vanilla JavaScript. No frameworks, no libraries.
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     CONFIG
  --------------------------------------------------------- */
  const PASSED_AWAY_DATE = new Date('2025-03-12T00:00:00'); // local time
  const STORY_IMAGE_COUNT = 8; // memory1.jpg ... memory8.jpg (used in HTML directly)
  const GALLERY_IMAGES = [
    'memory9.jpg', 'memory10.jpg', 'memory11.jpg',
    'memory12.png', 'memory13.jpg', 'memory14.jpg', 'memory15.jpg'
  ];

  /* ---------------------------------------------------------
     ENTRY POINT
  --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', initializeWebsite);

  function initializeWebsite() {
    initializeLoadingScreen();
    initializeStarsBackground();
    initializeCustomCursor();
    initializeScrollProgress();
    initializeNavbar();
    initializeCounter();
    initializeGallery();
    initializeLightbox();
    initializeAnimations();
    initializeQuotesCarousel();
    initializeMusic();
    initializeBackToTop();
    initializeFooterYear();
  }

  /* ---------------------------------------------------------
     LOADING SCREEN
  --------------------------------------------------------- */
  function initializeLoadingScreen() {
    const screen = document.getElementById('loading-screen');
    if (!screen) return;
    const minDuration = 2200; // ms
    const start = Date.now();

    function hide() {
      const elapsed = Date.now() - start;
      const wait = Math.max(0, minDuration - elapsed);
      setTimeout(() => {
        screen.classList.add('hidden');
        document.body.style.overflow = '';
      }, wait);
    }

    document.body.style.overflow = 'hidden';
    if (document.readyState === 'complete') {
      hide();
    } else {
      window.addEventListener('load', hide);
      // Fallback in case 'load' never fires cleanly
      setTimeout(hide, minDuration + 1500);
    }
  }

  /* ---------------------------------------------------------
     BACKGROUND STARS (lightweight canvas)
  --------------------------------------------------------- */
  function initializeStarsBackground() {
    const canvas = document.getElementById('stars-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let width, height;
    let rafId = null;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(120, Math.floor((width * height) / 12000));
      stars = Array.from({ length: count }, () => createStar());
    }

    function createStar() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.3 + 0.2,
        baseAlpha: Math.random() * 0.5 + 0.2,
        twinkleSpeed: Math.random() * 0.015 + 0.005,
        phase: Math.random() * Math.PI * 2
      };
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const t = Date.now();
      ctx.fillStyle = '#ffffff';
      stars.forEach((s) => {
        const alpha = s.baseAlpha + Math.sin(t * s.twinkleSpeed + s.phase) * 0.25;
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (!prefersReducedMotion) rafId = requestAnimationFrame(draw);
    }

    resize();
    draw();

    window.addEventListener('resize', debounce(() => {
      cancelAnimationFrame(rafId);
      resize();
      if (!prefersReducedMotion) draw();
    }, 200));
  }

  /* ---------------------------------------------------------
     CUSTOM CURSOR (desktop only)
  --------------------------------------------------------- */
  function initializeCustomCursor() {
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (isTouch) return;
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    document.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
      cursor.classList.add('active');
    });
    document.addEventListener('mouseleave', () => cursor.classList.remove('active'));
  }

  /* ---------------------------------------------------------
     SCROLL PROGRESS INDICATOR
  --------------------------------------------------------- */
  function initializeScrollProgress() {
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;
    let ticking = false;

    function update() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();
  }

  /* ---------------------------------------------------------
     NAVIGATION: sticky glass, active section, mobile menu
  --------------------------------------------------------- */
  function initializeNavbar() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    const links = Array.from(document.querySelectorAll('.nav-link'));
    const sections = links
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    if (!header) return;

    // Sticky glass background on scroll
    window.addEventListener('scroll', throttle(() => {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }, 100), { passive: true });

    // Mobile menu toggle
    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('open');
        toggle.classList.toggle('open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      });

      // Close after clicking a link
      links.forEach((link) => {
        link.addEventListener('click', () => closeMobileMenu());
      });

      // Close when clicking outside
      document.addEventListener('click', (e) => {
        if (!menu.classList.contains('open')) return;
        if (!menu.contains(e.target) && !toggle.contains(e.target)) {
          closeMobileMenu();
        }
      });

      // Close on Escape
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMobileMenu();
      });
    }

    function closeMobileMenu() {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }

    // Highlight active section using Intersection Observer
    if (sections.length) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            links.forEach((link) => {
              link.classList.toggle('active', link.dataset.section === id);
            });
          }
        });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ---------------------------------------------------------
     LIVE "DAYS SINCE" COUNTER
  --------------------------------------------------------- */
  function initializeCounter() {
    const els = {
      years: document.getElementById('count-years'),
      months: document.getElementById('count-months'),
      days: document.getElementById('count-days'),
      hours: document.getElementById('count-hours'),
      minutes: document.getElementById('count-minutes')
    };
    if (!els.years) return;

    function update() {
      const now = new Date();
      let diffMs = now - PASSED_AWAY_DATE;
      if (diffMs < 0) diffMs = 0;

      // Calendar-accurate breakdown
      let years = now.getFullYear() - PASSED_AWAY_DATE.getFullYear();
      let months = now.getMonth() - PASSED_AWAY_DATE.getMonth();
      let days = now.getDate() - PASSED_AWAY_DATE.getDate();
      let hours = now.getHours() - PASSED_AWAY_DATE.getHours();
      let minutes = now.getMinutes() - PASSED_AWAY_DATE.getMinutes();

      if (minutes < 0) { minutes += 60; hours--; }
      if (hours < 0) { hours += 24; days--; }
      if (days < 0) {
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
        months--;
      }
      if (months < 0) { months += 12; years--; }

      setValue(els.years, years);
      setValue(els.months, months);
      setValue(els.days, days);
      setValue(els.hours, hours);
      setValue(els.minutes, minutes);
    }

    function setValue(el, value) {
      if (el.textContent !== String(value)) {
        el.textContent = value;
      }
    }

    update();
    setInterval(update, 60 * 1000); // minute-level precision is sufficient for this display
  }

  /* ---------------------------------------------------------
     GALLERY: build grid with graceful missing-image handling
  --------------------------------------------------------- */
  function initializeGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;

    const validImages = [];

    GALLERY_IMAGES.forEach((filename, index) => {
      const item = document.createElement('div');
      item.className = 'gallery-item';
      item.setAttribute('role', 'listitem');

      const img = document.createElement('img');
      img.src = 'assets/' + filename;
      img.alt = 'A cherished memory of Najiba';
      img.loading = 'lazy';
      img.dataset.index = String(index);

      img.addEventListener('load', () => {
        img.classList.add('loaded');
        validImages.push({ src: img.src, alt: img.alt });
        img.dataset.galleryIndex = String(validImages.length - 1);
      });

      img.addEventListener('error', () => {
        item.remove();
      });

      item.addEventListener('click', () => {
        const galleryIndex = img.dataset.galleryIndex;
        if (galleryIndex !== undefined) {
          openLightbox(parseInt(galleryIndex, 10));
        }
      });

      item.appendChild(img);
      grid.appendChild(item);
    });

    // Expose for lightbox module
    window.__memoryGalleryImages = validImages;
  }

  /* ---------------------------------------------------------
     LIGHTBOX
  --------------------------------------------------------- */
  let lightboxState = { index: 0 };

  function initializeLightbox() {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    if (!lightbox) return;

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', () => navigateLightbox(-1));
    nextBtn.addEventListener('click', () => navigateLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hasAttribute('hidden')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    });

    // Touch swipe support
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const delta = touchEndX - touchStartX;
      if (Math.abs(delta) > 50) {
        navigateLightbox(delta > 0 ? -1 : 1);
      }
    }, { passive: true });
  }

  function openLightbox(index) {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    lightboxState.index = index;
    renderLightboxImage();
    lightbox.removeAttribute('hidden');
    requestAnimationFrame(() => lightbox.classList.add('open'));
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => lightbox.setAttribute('hidden', ''), 400);
  }

  function navigateLightbox(direction) {
    const images = window.__memoryGalleryImages || [];
    if (!images.length) return;
    lightboxState.index = (lightboxState.index + direction + images.length) % images.length;
    renderLightboxImage();
  }

  function renderLightboxImage() {
    const images = window.__memoryGalleryImages || [];
    const img = document.getElementById('lightbox-image');
    const data = images[lightboxState.index];
    if (!img || !data) return;
    img.src = data.src;
    img.alt = data.alt;
  }

  /* ---------------------------------------------------------
     SCROLL ANIMATIONS (Intersection Observer)
  --------------------------------------------------------- */
  function initializeAnimations() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach((el) => observer.observe(el));

    // Timeline cards fade/slide individually
    const timelineCards = document.querySelectorAll('.timeline-card');
    timelineCards.forEach((card) => {
      card.style.opacity = '0';
      card.style.transform = card.dataset.side === 'left' ? 'translateX(-24px)' : 'translateX(24px)';
      card.style.transition = 'opacity 800ms cubic-bezier(0.22,1,0.36,1), transform 800ms cubic-bezier(0.22,1,0.36,1)';
    });

    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateX(0)';
          timelineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    timelineCards.forEach((card) => timelineObserver.observe(card));
  }

  /* ---------------------------------------------------------
     QUOTES CAROUSEL
  --------------------------------------------------------- */
  function initializeQuotesCarousel() {
    const carousel = document.getElementById('quotes-carousel');
    const dotsWrap = document.getElementById('quotes-dots');
    if (!carousel || !dotsWrap) return;

    const cards = Array.from(carousel.querySelectorAll('.quote-card'));
    if (!cards.length) return;

    let current = 0;
    let timer = null;
    const intervalMs = 5000;

    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Show quote ' + (i + 1));
      dot.addEventListener('click', () => {
        goTo(i);
        restartTimer();
      });
      dotsWrap.appendChild(dot);
    });

    const dots = Array.from(dotsWrap.children);

    function goTo(index) {
      cards[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = index;
      cards[current].classList.add('active');
      dots[current].classList.add('active');
    }

    function next() {
      goTo((current + 1) % cards.length);
    }

    function startTimer() {
      timer = setInterval(next, intervalMs);
    }
    function restartTimer() {
      clearInterval(timer);
      startTimer();
    }

    goTo(0);
    startTimer();

    carousel.addEventListener('mouseenter', () => clearInterval(timer));
    carousel.addEventListener('mouseleave', startTimer);
  }

  /* ---------------------------------------------------------
     MUSIC PLAYER
  --------------------------------------------------------- */
  function initializeMusic() {
    const audio = document.getElementById('audio-player');
    const playBtn = document.getElementById('play-pause-btn');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    const progress = document.getElementById('music-progress');
    const volume = document.getElementById('music-volume');
    const currentTimeEl = document.getElementById('music-current-time');
    const durationEl = document.getElementById('music-duration');
    const availableBlock = document.getElementById('music-available');
    const unavailableMsg = document.getElementById('music-unavailable');
    if (!audio) return;

    let isReady = false;

    audio.addEventListener('loadedmetadata', () => {
      isReady = true;
      durationEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('error', () => {
      if (!isReady) {
        availableBlock.hidden = true;
        unavailableMsg.hidden = false;
      }
    });

    // If metadata hasn't loaded shortly after page load, assume missing file
    setTimeout(() => {
      if (!isReady && audio.readyState === 0) {
        availableBlock.hidden = true;
        unavailableMsg.hidden = false;
      }
    }, 2500);

    playBtn.addEventListener('click', () => {
      if (audio.paused) {
        audio.play().catch(() => {
          availableBlock.hidden = true;
          unavailableMsg.hidden = false;
        });
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => {
      iconPlay.hidden = true;
      iconPause.hidden = false;
      playBtn.setAttribute('aria-label', 'Pause music');
    });

    audio.addEventListener('pause', () => {
      iconPlay.hidden = false;
      iconPause.hidden = true;
      playBtn.setAttribute('aria-label', 'Play music');
    });

    audio.addEventListener('timeupdate', () => {
      if (!audio.duration) return;
      progress.value = (audio.currentTime / audio.duration) * 100;
      currentTimeEl.textContent = formatTime(audio.currentTime);
    });

    progress.addEventListener('input', () => {
      if (!audio.duration) return;
      audio.currentTime = (progress.value / 100) * audio.duration;
    });

    volume.addEventListener('input', () => {
      audio.volume = volume.value / 100;
    });
    audio.volume = volume.value / 100;

    function formatTime(seconds) {
      if (!isFinite(seconds)) return '0:00';
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return m + ':' + String(s).padStart(2, '0');
    }
  }

  /* ---------------------------------------------------------
     BACK TO TOP
  --------------------------------------------------------- */
  function initializeBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', throttle(() => {
      btn.hidden = window.scrollY <= 500;
      if (window.scrollY > 500) btn.classList.add('visible');
      else btn.classList.remove('visible');
    }, 150), { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------------------------------------------------
     FOOTER YEAR
  --------------------------------------------------------- */
  function initializeFooterYear() {
    const el = document.getElementById('footer-year');
    if (!el) return;
    el.textContent = String(new Date().getFullYear());
  }

  /* ---------------------------------------------------------
     UTILITIES: debounce / throttle
  --------------------------------------------------------- */
  function debounce(fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function throttle(fn, wait) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, args);
      }
    };
  }

})();
