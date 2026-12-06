/* ============================================================
   TechSolutions – script.js
   All interactions, navigation, animations, form validation
   ============================================================ */

'use strict';

/* ── Navbar scroll behaviour ─────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        navbar.classList.toggle('scrolled', y > 20);
        lastY = y;
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();

/* ── Hamburger / Mobile menu ─────────────────────────────── */
(function initMobileMenu() {
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('#mobile-menu a');

  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
  }

  hamburger.addEventListener('click', toggleMenu);

  // Close on any mobile nav link click
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu();
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (
      mobileMenu.classList.contains('open') &&
      !mobileMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) closeMenu();
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });

  // Close menu if window resizes past mobile breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMenu();
  });
})();

/* ── Smooth scroll for all anchor links ──────────────────── */
(function initSmoothScroll() {
  const navHeight = () => parseInt(getComputedStyle(document.documentElement)
    .getPropertyValue('--nav-h')) || 68;

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight();
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ── Active nav link highlight ───────────────────────────── */
(function initActiveLinks() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  if (!sections.length || !navLinks.length) return;

  const navH = () => parseInt(getComputedStyle(document.documentElement)
    .getPropertyValue('--nav-h')) || 68;

  let ticking = false;

  function update() {
    const scrollMid = window.scrollY + navH() + 80;
    let current = '';

    sections.forEach(sec => {
      if (sec.offsetTop <= scrollMid) current = sec.id;
    });

    navLinks.forEach(a => {
      a.style.color = '';
      a.style.background = '';
      if (a.getAttribute('href') === '#' + current) {
        a.style.color = 'var(--gold)';
        a.style.background = 'rgba(168,121,57,.08)';
      }
    });
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  update();
})();

/* ── Reveal on scroll (IntersectionObserver) ─────────────── */
(function initReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ── Scroll-to-top button ────────────────────────────────── */
(function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        btn.classList.toggle('visible', window.scrollY > 400);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ── Toast helper ────────────────────────────────────────── */
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ── Pricing → scroll to contact (CTA buttons) ──────────── */
(function initPricingButtons() {
  document.querySelectorAll('.pricing-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const contact = document.getElementById('contact');
      if (!contact) return;
      const navH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-h')) || 68;
      const top = contact.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });

      // Pre-select service in form if matching
      const card = btn.closest('.pricing-card');
      const selectEl = document.getElementById('service');
      if (card && selectEl) {
        const num = card.querySelector('.pricing-num');
        if (num) {
          const txt = num.textContent.toLowerCase();
          if      (txt.includes('01')) selectEl.value = 'Computer Support';
          else if (txt.includes('02')) selectEl.value = 'Organized Digital Spreadsheet';
          else if (txt.includes('03')) selectEl.value = 'Income & Expense Tracking';
        }
      }
    });
  });
})();

/* ── Inquiry Form validation & mock submit ───────────────── */
(function initContactForm() {
  const form       = document.getElementById('inquiry-form');
  const formWrap   = document.getElementById('form-wrap');
  const successMsg = document.getElementById('form-success');
  if (!form) return;

  function getField(id)  { return document.getElementById(id); }
  function getGroup(id)  { return getField(id)?.closest('.form-group'); }

  function validate(id, fn) {
    const el    = getField(id);
    const group = getGroup(id);
    if (!el || !group) return true;

    const ok = fn(el.value.trim());
    group.classList.toggle('invalid', !ok);
    return ok;
  }

  // Real-time clear error on input
  ['name', 'email', 'service', 'message'].forEach(id => {
    const el = getField(id);
    if (el) {
      el.addEventListener('input', () => {
        getGroup(id)?.classList.remove('invalid');
      });
      el.addEventListener('change', () => {
        getGroup(id)?.classList.remove('invalid');
      });
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    const v1 = validate('name',    v => v.length >= 2);
    const v2 = validate('email',   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    const v3 = validate('service', v => v !== '' && v !== null);
    const v4 = validate('message', v => v.length >= 10);

    if (!v1 || !v2 || !v3 || !v4) {
      // Scroll to first error
      const firstInvalid = form.querySelector('.form-group.invalid input, .form-group.invalid select, .form-group.invalid textarea');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Simulate submit
    const btn = form.querySelector('.submit-btn');
    btn.disabled = true;
    btn.textContent = 'Sending…';

    setTimeout(() => {
      if (formWrap)   formWrap.style.display = 'none';
      if (successMsg) successMsg.style.display = 'block';
      showToast('Message preview ready — demo only.');
    }, 900);
  });
})();

/* ── Keyboard focus ring for accessibility ───────────────── */
(function initFocusRing() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') document.body.classList.add('using-keyboard');
  });
  document.addEventListener('mousedown', () => {
    document.body.classList.remove('using-keyboard');
  });
})();