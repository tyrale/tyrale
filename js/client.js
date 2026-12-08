// Minimal interactive controls: mobile menu, active nav tracking,
// endorsement filter tabs, and viewport-aware video play/pause.
document.addEventListener('DOMContentLoaded', function () {
  var navToggle = document.querySelector('.nav-toggle');
  var siteNav = document.getElementById('site-nav');
  var navLinks = document.querySelectorAll('.site-nav a[href^="#"]');

  // Mobile nav toggle
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
      navToggle.textContent = expanded ? 'Menu' : 'Close';
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
        navToggle.textContent = 'Menu';
      });
    });
  }

  // Active nav highlighting
  var linkById = {};
  navLinks.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    if (id) linkById[id] = link;
  });

  var sections = Object.keys(linkById)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      var best = null;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (!best || entry.intersectionRatio > best.intersectionRatio) {
          best = entry;
        }
      });
      if (best && linkById[best.target.id]) {
        navLinks.forEach(function (l) { l.classList.remove('is-active'); });
        linkById[best.target.id].classList.add('is-active');
      }
    }, {
      rootMargin: '-25% 0px -55% 0px',
      threshold: [0, 0.2, 0.5, 0.8]
    });

    sections.forEach(function (sec) { navObserver.observe(sec); });
  }

  // Endorsement perspective filter
  var filterButtons = document.querySelectorAll('.filter-btn');
  var quoteCards = document.querySelectorAll('.quote-card');

  function updateQuoteSpan() {
    var visible = Array.prototype.filter.call(quoteCards, function (c) {
      return !c.classList.contains('is-hidden');
    });
    quoteCards.forEach(function (c) { c.classList.remove('is-span-full'); });
    if (visible.length % 2 === 1 && visible.length > 1) {
      visible[visible.length - 1].classList.add('is-span-full');
    }
  }

  updateQuoteSpan();

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      quoteCards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-group') === filter;
        card.classList.toggle('is-hidden', !match);
      });
      updateQuoteSpan();
    });
  });

  // Video viewport playback + manual Play/Pause controls
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var workVideos = document.querySelectorAll('.work-media');

  workVideos.forEach(function (box) {
    var video = box.querySelector('video');
    var btn = box.querySelector('.media-toggle');
    if (!video || !btn) return;

    function syncButton(playing) {
      btn.setAttribute('data-state', playing ? 'playing' : 'paused');
      btn.textContent = playing ? 'Pause' : 'Play';
    }

    btn.addEventListener('click', function () {
      if (video.paused) {
        video.setAttribute('data-user-paused', 'false');
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
        syncButton(true);
      } else {
        video.setAttribute('data-user-paused', 'true');
        video.pause();
        syncButton(false);
      }
    });

    if (!prefersReduced && 'IntersectionObserver' in window) {
      var vidObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (video.getAttribute('data-user-paused') === 'true') return;
          if (entry.isIntersecting) {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
            syncButton(true);
          } else if (!video.paused) {
            video.pause();
            syncButton(false);
          }
        });
      }, { threshold: 0.35 });
      vidObserver.observe(box);
    } else {
      syncButton(false);
    }
  });
});
