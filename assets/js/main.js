/* =========================================================
   Aaron Gabudao — Developer Portfolio
   Vanilla JavaScript only
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -----------------------------
     Theme toggle (localStorage)
     ----------------------------- */
  var themeButtons = Array.prototype.slice.call(document.querySelectorAll('.js-theme-toggle'));
  var themeColorMeta = document.getElementById('themeColorMeta');

  function applyTheme(theme) {
    var isLight = theme === 'light';
    root.setAttribute('data-theme', isLight ? 'light' : 'dark');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isLight ? '#f7f6f2' : '#080b12');
    }
    themeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      btn.setAttribute('title', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    });
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme } }));
  }

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  applyTheme(currentTheme());

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('theme', next); } catch (e) {}
      applyTheme(next);
    });
  });

  /* -----------------------------
     Mobile hamburger menu
     ----------------------------- */
  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) setMenu(false);
    });
  }

  /* -----------------------------
     Smooth scroll for anchor links
     ----------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      var target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }
    });
  });

  /* -----------------------------
     Reveal on scroll
     ----------------------------- */
  var revealElements = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) { el.classList.add('visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(function (el) { revealObserver.observe(el); });
  }

  /* -----------------------------
     Active navigation highlight
     ----------------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var trackedSections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    trackedSections.forEach(function (section) { activeObserver.observe(section); });
  }

  /* -----------------------------
     Typing animation
     ----------------------------- */
  var typedEl = document.getElementById('typedText');

  if (typedEl && !reducedMotion) {
    var phrases = ['web experiences.', 'useful applications.', 'digital solutions.'];
    var phraseIndex = 0;
    var charIndex = 0;
    var deleting = false;

    function tick() {
      var phrase = phrases[phraseIndex];

      if (!deleting) {
        charIndex++;
        typedEl.textContent = phrase.slice(0, charIndex);
        if (charIndex === phrase.length) {
          deleting = true;
          window.setTimeout(tick, 1900);
          return;
        }
        window.setTimeout(tick, 65);
      } else {
        charIndex--;
        typedEl.textContent = phrase.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(tick, 350);
          return;
        }
        window.setTimeout(tick, 35);
      }
    }

    window.setTimeout(tick, 900);
  }

  /* -----------------------------
     Scroll progress & navbar depth
     ----------------------------- */
  var siteNav = document.getElementById('siteNav');
  var scrollProgress = document.getElementById('scrollProgress');

  function updateScrollUI() {
    var scrollTop = window.scrollY || root.scrollTop || 0;
    if (siteNav) {
      siteNav.classList.toggle('scrolled', scrollTop > 16);
    }
    if (scrollProgress) {
      var docHeight = root.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      scrollProgress.style.width = pct.toFixed(2) + '%';
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();

  /* -----------------------------
     Project category filter
     ----------------------------- */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll('.project-card'));

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      projectCards.forEach(function (card) {
        var cat = card.getAttribute('data-category');
        var show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* -----------------------------
     Project case study modal
     ----------------------------- */
  var projectData = {
    airline: {
      title: 'Airline Reservation System',
      category: '✈ C++ Programming',
      image: 'assets/images/airline.png',
      summary: 'A complete C++ console application designed to handle end-to-end airline booking workflows with persistent file storage.',
      highlights: [
        'Passenger profile creation and management with input validation',
        'Interactive flight schedule selection and real-time seat availability',
        'Automated fare & payment computation with booking cancellation support',
        'Persistent record storage using C++ file handling streams'
      ],
      tags: ['C++', 'Console App', 'File Handling', 'Data Structures'],
      github: 'https://github.com/agabudao3-lgtm'
    },
    offlinehub: {
      title: 'Digital Offline Learning Hub',
      category: '◈ Capstone Project',
      image: 'assets/images/offlinehub.png',
      summary: 'An offline-first educational platform built for Carranglan National High School, using a pfSense Captive Portal to serve DepEd modules and video lessons without internet access.',
      highlights: [
        'Zero-internet local network delivery via pfSense Captive Portal',
        'Structured repository for DepEd learning modules and video lessons',
        'Clean, student-friendly web interface accessible from phones and laptops',
        'Designed for low-connectivity communities to bridge digital access gaps'
      ],
      tags: ['pfSense', 'Captive Portal', 'Networking', 'Offline Web'],
      github: 'https://github.com/agabudao3-lgtm'
    },
    campuswifi: {
      title: 'CLSU Wi-Fi Monitoring Prototype',
      category: '⌁ Networking Project',
      image: 'assets/images/campuswifi.png',
      summary: 'A campus connectivity dashboard prototype featuring an interactive Wi-Fi map, live Access Point status indicators, and a streamlined network issue reporting flow.',
      highlights: [
        'Visual campus map highlighting Access Point coverage zones',
        'Real-time AP connection status indicators for quick diagnostics',
        'Built-in network issue reporting form for students and staff',
        'Responsive front-end built with semantic HTML, CSS, and JavaScript'
      ],
      tags: ['Networking', 'Wi-Fi Mapping', 'HTML', 'CSS', 'JavaScript'],
      github: 'https://github.com/agabudao3-lgtm'
    },
    arduino: {
      title: 'Automated Spray Dispenser',
      category: '⚙ Embedded Systems / IoT',
      image: 'assets/images/arduino.png',
      summary: 'A contactless hygiene prototype powered by an Arduino Uno, using an HC-SR04 ultrasonic sensor to detect proximity and actuate a micro servo trigger.',
      highlights: [
        'Touch-free distance sensing via HC-SR04 ultrasonic module',
        'Precise mechanical trigger actuation using a micro servo motor',
        'Debounced detection logic in Arduino C++ to prevent false triggers',
        'Compact, practical hardware-software integration prototype'
      ],
      tags: ['Arduino Uno', 'C++', 'HC-SR04', 'Servo Motor', 'IoT'],
      github: 'https://github.com/agabudao3-lgtm'
    }
  };

  var modal = document.getElementById('projectModal');
  var modalClose = document.getElementById('modalClose');
  var modalDoneBtn = document.getElementById('modalDoneBtn');
  var modalImg = document.getElementById('modalImg');
  var modalCategory = document.getElementById('modalCategory');
  var modalTitle = document.getElementById('modalTitle');
  var modalSummary = document.getElementById('modalSummary');
  var modalHighlights = document.getElementById('modalHighlights');
  var modalTags = document.getElementById('modalTags');
  var modalGithub = document.getElementById('modalGithub');
  var lastFocusedEl = null;

  function openProjectModal(key) {
    var data = projectData[key];
    if (!modal || !data) return;

    lastFocusedEl = document.activeElement;
    modalImg.src = data.image;
    modalImg.alt = data.title + ' preview';
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalGithub.href = data.github;

    modalHighlights.innerHTML = '';
    data.highlights.forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = '';
    data.tags.forEach(function (tag) {
      var span = document.createElement('span');
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll('[data-open-project]').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openProjectModal(trigger.getAttribute('data-open-project'));
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeProjectModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener('click', closeProjectModal);
  if (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeProjectModal();
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeProjectModal();
    }
  });

  /* -----------------------------
     Copy email button
     ----------------------------- */
  var copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    var defaultCopyLabel = copyEmailBtn.textContent;
    var copyTimer = null;

    copyEmailBtn.addEventListener('click', function () {
      var email = copyEmailBtn.getAttribute('data-email') || 'agabudao3@gmail.com';
      function showCopied() {
        copyEmailBtn.textContent = 'Email copied ✓';
        copyEmailBtn.classList.add('copied');
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(function () {
          copyEmailBtn.textContent = defaultCopyLabel;
          copyEmailBtn.classList.remove('copied');
        }, 2200);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {});
      } else {
        var temp = document.createElement('textarea');
        temp.value = email;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
          showCopied();
        } catch (e) {}
        document.body.removeChild(temp);
      }
    });
  }

  /* -----------------------------
     Hero code window tabs
     ----------------------------- */
  var codeTabs = Array.prototype.slice.call(document.querySelectorAll('[data-code-tab]'));
  var codePanels = Array.prototype.slice.call(document.querySelectorAll('[data-code-panel]'));

  codeTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-code-tab');
      codeTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      codePanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-code-panel') !== target;
      });
    });
  });

  /* -----------------------------
     Subtle card cursor spotlight
     ----------------------------- */
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.project-card, .credential').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });
  }

  /* -----------------------------
     Footer year
     ----------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
