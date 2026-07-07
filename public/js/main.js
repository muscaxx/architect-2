/**
 * ATELIER İç Mimarlık — Main JavaScript
 * Features:
 *   1. Mobile hamburger menu toggle
 *   2. Intersection Observer scroll-reveal
 *   3. Active nav link highlighting
 *   4. Project card hover micro-interactions
 *   5. Smooth scroll fallback
 *   6. Category filter: active tab state from URL
 *   7. Count-up animation for stat numbers
 */

'use strict';

(function () {

  /* ─── 1. Mobile Hamburger Menu ──────────────────────────────────────────── */
  function initHamburger() {
    const hamburger = document.querySelector('.nav-hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');

    if (!hamburger || !mobileMenu) return;

    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));

      // Prevent body scroll when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu on outside click
    document.addEventListener('click', function (e) {
      const header = document.querySelector('.site-header');
      if (header && !header.contains(e.target) && mobileMenu.classList.contains('is-open')) {
        hamburger.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        hamburger.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        hamburger.focus();
      }
    });

    // Close menu when a mobile link is clicked
    const mobileLinks = mobileMenu.querySelectorAll('.mobile-menu__link');
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  /* ─── 2. Scroll Reveal via IntersectionObserver ─────────────────────────── */
  function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    // Immediately reveal if reduced motion is preferred
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      elements.forEach(function (el) { el.classList.add('revealed'); });
      return;
    }

    if (!('IntersectionObserver' in window)) {
      // Fallback: reveal everything
      elements.forEach(function (el) { el.classList.add('revealed'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = parseInt(entry.target.style.animationDelay) || 0;
          setTimeout(function () {
            entry.target.classList.add('revealed');
          }, delay);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    elements.forEach(function (el) { observer.observe(el); });
  }

  /* ─── 3. Active Nav Link ─────────────────────────────────────────────────── */
  function initActiveNav() {
    var currentPath = window.location.pathname;
    var navLinks = document.querySelectorAll('.nav-link, .mobile-menu__link');

    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href) return;

      // Exact match or prefix match for sub-routes
      var isActive = false;
      if (href === '/' && currentPath === '/') {
        isActive = true;
      } else if (href !== '/' && currentPath.startsWith(href.split('?')[0].split('#')[0])) {
        isActive = true;
      }

      if (isActive) {
        link.classList.add('nav-link--active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ─── 4. Project Card Hover Micro-interactions ───────────────────────────── */
  function initCardHover() {
    var cards = document.querySelectorAll('.project-card');

    cards.forEach(function (card) {
      var gradient = card.querySelector('.project-card__gradient');
      if (!gradient) return;

      // Subtle parallax tilt on mousemove
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        var y = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
        gradient.style.transform = 'scale(1.04) rotateX(' + y + 'deg) rotateY(' + x + 'deg)';
        gradient.style.transition = 'transform 0.1s linear';
      });

      card.addEventListener('mouseleave', function () {
        gradient.style.transform = '';
        gradient.style.transition = 'transform 0.7s cubic-bezier(0.25, 0.1, 0.25, 1)';
      });
    });
  }

  /* ─── 5. Smooth Scroll Fallback ──────────────────────────────────────────── */
  function initSmoothScroll() {
    // Native CSS scroll-behavior handles modern browsers.
    // This polyfill handles older browsers and hash links.
    document.addEventListener('click', function (e) {
      var target = e.target.closest('a[href^="#"]');
      if (!target) return;

      var hash = target.getAttribute('href');
      if (hash === '#') return;

      var destination = document.querySelector(hash);
      if (!destination) return;

      e.preventDefault();
      destination.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Update URL without jumping
      if (history.pushState) {
        history.pushState(null, null, hash);
      }
    });
  }

  /* ─── 6. Category Filter Active State ───────────────────────────────────── */
  function initFilterTabs() {
    var params = new URLSearchParams(window.location.search);
    var activeKat = params.get('kategori');
    var tabs = document.querySelectorAll('.filter-tab');

    tabs.forEach(function (tab) {
      var tabHref = tab.getAttribute('href') || '';
      var tabParams = new URLSearchParams(tabHref.split('?')[1] || '');
      var tabKat = tabParams.get('kategori');

      // Server already sets the active class via EJS, but reinforce on the client
      // for the case where JS manipulates the DOM.
      if (activeKat === tabKat || (!activeKat && !tabKat)) {
        tab.classList.add('filter-tab--active');
        tab.setAttribute('aria-selected', 'true');
      } else {
        tab.classList.remove('filter-tab--active');
        tab.setAttribute('aria-selected', 'false');
      }
    });
  }

  /* ─── 7. Count-Up Animation ──────────────────────────────────────────────── */
  function initCountUp() {
    var counters = document.querySelectorAll('.count-up');
    if (!counters.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      counters.forEach(function (el) {
        el.textContent = el.getAttribute('data-target');
      });
      return;
    }

    var hasStarted = false;

    function startCounting() {
      if (hasStarted) return;
      hasStarted = true;

      counters.forEach(function (counter) {
        var target = parseInt(counter.getAttribute('data-target'), 10) || 0;
        var duration = 1600; // ms
        var startTime = null;
        var startValue = 0;

        function step(timestamp) {
          if (!startTime) startTime = timestamp;
          var elapsed = timestamp - startTime;
          var progress = Math.min(elapsed / duration, 1);
          // Ease out cubic
          var eased = 1 - Math.pow(1 - progress, 3);
          var current = Math.round(startValue + (target - startValue) * eased);
          counter.textContent = current;
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            counter.textContent = target;
          }
        }

        requestAnimationFrame(step);
      });
    }

    // Trigger when hero meta section enters viewport
    if ('IntersectionObserver' in window) {
      var heroMeta = document.querySelector('.hero-meta');
      if (!heroMeta) {
        startCounting();
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            startCounting();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });

      observer.observe(heroMeta);
    } else {
      startCounting();
    }
  }

  /* ─── 8. Nav Scroll Shrink (bonus polish) ────────────────────────────────── */
  function initNavScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var lastScroll = 0;

    window.addEventListener('scroll', function () {
      var current = window.scrollY;

      if (current > 80) {
        header.style.boxShadow = '0 2px 20px rgba(28,26,24,0.06)';
      } else {
        header.style.boxShadow = '';
      }

      lastScroll = current;
    }, { passive: true });
  }

  /* ─── Init All ───────────────────────────────────────────────────────────── */
  function init() {
    initHamburger();
    initScrollReveal();
    initActiveNav();
    initCardHover();
    initSmoothScroll();
    initFilterTabs();
    initCountUp();
    initNavScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
