(() => {
  'use strict';

  // 1. Pasek postępu przewijania (fallback JS, gdy brak wsparcia CSS scroll-driven animations)
  const progressBar = document.getElementById('scroll-progress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (progressBar && !reducedMotion && !CSS.supports('animation-timeline', 'scroll()')) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 2. Animacja pojawiania się sekcji (fallback IntersectionObserver)
  if (
    !reducedMotion &&
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
  ) {
    const revealEls = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-fallback-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => {
      el.classList.add('is-fallback-hidden');
      observer.observe(el);
    });
  }

  // 3. Odliczanie do Utpanna Ekadaśi (4 grudnia 2026 r., 00:00 czasu polskiego CET)
  const labelEl = document.getElementById('countdown-label');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');

  const ekadashiStart = new Date('2026-12-04T00:00:00+01:00');
  const ekadashiEnd = new Date('2026-12-05T07:28:00+01:00');

  const pad = (n) => String(n).padStart(2, '0');

  const updateCountdown = () => {
    if (!hoursEl || !minutesEl || !secondsEl || !labelEl) return;
    const now = new Date();

    if (now < ekadashiStart) {
      const diffMs = ekadashiStart - now;
      const totalSec = Math.floor(diffMs / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      labelEl.textContent = 'Do początku jutrzejszego Utpanna Ekadaśi (czas polski):';
      hoursEl.textContent = pad(hrs);
      minutesEl.textContent = pad(mins);
      secondsEl.textContent = pad(secs);
    } else if (now < ekadashiEnd) {
      const diffMs = ekadashiEnd - now;
      const totalSec = Math.floor(diffMs / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      labelEl.textContent = 'Dziś Utpanna Ekadaśi! Do zakończenia postu (Parana):';
      hoursEl.textContent = pad(hrs);
      minutesEl.textContent = pad(mins);
      secondsEl.textContent = pad(secs);
    } else {
      labelEl.textContent = 'Utpanna Ekadaśi 2026 już minęło — do zobaczenia za rok!';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
    }
  };

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // 4. Przełącznik strefy czasowej (Polska CET vs Indie IST)
  const tzButtons = document.querySelectorAll('.tz-btn');
  const tzFields = document.querySelectorAll('[data-tz-pl][data-tz-in]');

  tzButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.tz;
      tzButtons.forEach((b) => {
        const active = b.dataset.tz === selected;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      tzFields.forEach((field) => {
        field.textContent = selected === 'in' ? field.dataset.tzIn : field.dataset.tzPl;
      });
    });
  });

  // 5. Interaktywna lista przygotowań zapisywana w localStorage
  const STORAGE_KEY = 'utpanna-ekadashi-2026-checklist-pl';
  const checkboxes = document.querySelectorAll('#ekadashi-checklist input[type="checkbox"]');
  const counterEl = document.getElementById('checklist-counter');

  let savedState = {};
  try {
    savedState = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    savedState = {};
  }

  const syncChecklist = () => {
    let checkedCount = 0;
    checkboxes.forEach((cb) => {
      if (cb.checked) checkedCount += 1;
    });
    if (counterEl) {
      counterEl.textContent = `${checkedCount} / ${checkboxes.length}`;
    }
  };

  checkboxes.forEach((cb) => {
    const key = cb.dataset.task;
    if (key && savedState[key]) {
      cb.checked = true;
    }
    cb.addEventListener('change', () => {
      if (key) {
        savedState[key] = cb.checked;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
        } catch {
          // Ignoruj błędy limitu pamięci przeglądarki
        }
      }
      syncChecklist();
    });
  });
  syncChecklist();

  // 6. Natywny <dialog> Lightbox dla ilustracji
  const lightbox = document.getElementById('image-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const triggers = document.querySelectorAll('.lightbox-trigger');

  if (lightbox && lightboxImg && lightboxCaption) {
    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lightboxImg.src = trigger.dataset.lightboxSrc || '';
        lightboxImg.alt = trigger.dataset.lightboxAlt || '';
        lightboxCaption.textContent = trigger.dataset.lightboxCaption || '';
        lightbox.showModal();
      });
    });

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }
})();
