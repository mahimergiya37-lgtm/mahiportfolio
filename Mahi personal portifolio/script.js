
'use strict';

const storage = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
};

/* MOBILE NAVIGATION MENU*/
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');
const navLinks = primaryNav ? primaryNav.querySelectorAll('.nav-link') : [];

function openNav() {
  primaryNav.classList.add('is-open');
  navToggle.setAttribute('aria-expanded', 'true');
  navToggle.setAttribute('aria-label', 'Close navigation menu');
}

function closeNav() {
  primaryNav.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open navigation menu');
}

if (navToggle && primaryNav) {
  navToggle.addEventListener('click', () => {
    primaryNav.classList.contains('is-open') ? closeNav() : openNav();
  });

  // Close after choosing a link
  navLinks.forEach(link => link.addEventListener('click', closeNav));

  // Close with the Escape key
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
      closeNav();
      navToggle.focus();
    }
  });

  // Close when clicking outside the menu
  document.addEventListener('click', event => {
    if (!primaryNav.classList.contains('is-open')) return;
    if (primaryNav.contains(event.target) || navToggle.contains(event.target)) return;
    closeNav();
  });

  // Reset when growing to desktop width
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 860) closeNav();
  });
}

/* THEME TOGGLE */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const root = document.documentElement;
const THEME_KEY = 'portfolio-theme';

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';

  if (themeIcon) themeIcon.textContent = isDark ? '☀️' : '🌙';
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  storage.set(THEME_KEY, theme);
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}

/* TYPING EFFECT (hero)*/
const typedEl = document.getElementById('typed');

if (typedEl) {
  const phrases = ['Computer Science Student.', 'Web Developer.'];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    typedEl.textContent = phrases[0];          // no animation for reduced-motion users
  } else {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    (function type() {
      const current = phrases[phraseIndex];
      typedEl.textContent = current.slice(0, charIndex);

      if (!deleting) {
        if (charIndex < current.length) {
          charIndex++;
          setTimeout(type, 90);
        } else {
          deleting = true;
          setTimeout(type, 1600);              // pause before deleting
        }
      } else {
        if (charIndex > 0) {
          charIndex--;
          setTimeout(type, 45);
        } else {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(type, 300);
        }
      }
    })();
  }
}

/* SCROLL REVEAL */
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  // Fallback for very old browsers
  revealItems.forEach(item => item.classList.add('is-visible'));
}

/* ANIMATED SKILL BARS */
const skillBars = document.querySelectorAll('.skill-bar > span');

if ('IntersectionObserver' in window && skillBars.length) {
  const barObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const level = entry.target.dataset.level || '0';
        entry.target.style.width = level + '%';
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  skillBars.forEach(bar => barObserver.observe(bar));
} else {
  skillBars.forEach(bar => { bar.style.width = (bar.dataset.level || 0) + '%'; });
}

/* ACTIVE NAV LINK ON SCROLL*/
const sections = document.querySelectorAll('main section[id]');

if ('IntersectionObserver' in window && sections.length && navLinks.length) {
  const sectionObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;

        navLinks.forEach(link => {
          const isMatch = link.getAttribute('href') === '#' + id;
          link.classList.toggle('is-active', isMatch);
          if (isMatch) {
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    },
    // Trigger when a section crosses the middle of the viewport
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach(section => sectionObserver.observe(section));
}

/* BACK-TO-TOP BUTTON*/
const toTop = document.getElementById('toTop');

if (toTop) {
  window.addEventListener(
    'scroll',
    () => {
      toTop.classList.toggle('is-visible', window.scrollY > 500);
    },
    { passive: true }
  );

  toTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* CONTACT FORM VALIDATION */
const form = document.getElementById('contactForm');

if (form) {
  const statusBox = document.getElementById('formStatus');
  const messageInput = form.elements.message;
  const counter = document.getElementById('messageCount');
  const MAX_LENGTH = 1000;

  const rules = {
    name(value) {
      const v = value.trim();
      if (v.length < 2) return 'Please enter your name (at least 2 characters).';
      if (!/^[A-Za-z\u00C0-\u024F\s'.-]+$/.test(v)) {
        return 'Name can only contain letters, spaces, apostrophes and hyphens.';
      }
      return '';
    },
    email(value) {
      const v = value.trim();
      if (!v) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v)) {
        return 'Please enter a valid email address (e.g. you@example.com).';
      }
      return '';
    },
    subject(value) {
      if (value.trim().length < 3) return 'Please enter a subject (at least 3 characters).';
      return '';
    },
    message(value) {
      const v = value.trim();
      if (v.length < 10) return 'Please write a message of at least 10 characters.';
      if (v.length > MAX_LENGTH) return 'Message must be ' + MAX_LENGTH + ' characters or fewer.';
      return '';
    }
  };

  /* Show / clear the error state of a single field */
  function setFieldState(name, errorMessage) {
    const input = form.elements[name];
    const errorBox = document.getElementById(name + 'Error');
    const wrapper = input.closest('.field');

    if (errorMessage) {
      wrapper.classList.add('has-error');
      errorBox.textContent = errorMessage;
      input.setAttribute('aria-invalid', 'true');
    } else {
      wrapper.classList.remove('has-error');
      errorBox.textContent = '';
      input.removeAttribute('aria-invalid');
    }
    return !errorMessage;
  }

  function validateField(name) {
    return setFieldState(name, rules[name](form.elements[name].value));
  }

  function validateAll() {
    return Object.keys(rules).map(validateField).every(Boolean);
  }

  /* Live validation: on blur always, on input only after an error appeared */
  Object.keys(rules).forEach(name => {
    const input = form.elements[name];

    input.addEventListener('blur', () => validateField(name));

    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('has-error')) {
        validateField(name);
      }
    });
  });

  /* Character counter for the textarea */
  if (messageInput && counter) {
    const updateCounter = () => {
      counter.textContent = messageInput.value.length + ' / ' + MAX_LENGTH;
    };
    messageInput.addEventListener('input', updateCounter);
    updateCounter();
  }

  /* Submit */
  form.addEventListener('submit', event => {
    event.preventDefault();

    if (!validateAll()) {
      statusBox.textContent = 'Please fix the highlighted fields and try again.';
      statusBox.className = 'form-status is-error';

      const firstInvalid = form.querySelector('.has-error input, .has-error textarea');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    statusBox.textContent = '';
    statusBox.className = 'form-status';

    /* Simulated send.
       For real delivery, replace this with fetch() to Formspree, Netlify Forms,
       or your own backend endpoint. */
    setTimeout(() => {
      form.reset();
      Object.keys(rules).forEach(name => setFieldState(name, ''));
      if (counter) counter.textContent = '0 / ' + MAX_LENGTH;

      submitBtn.disabled = false;
      submitBtn.textContent = 'Send message';

      statusBox.textContent = "Thanks! Your message passed validation — I'll reply within 24 hours.";
      statusBox.className = 'form-status is-success';
    }, 900);
  });
}

/*  DYNAMIC FOOTER YEAR */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();