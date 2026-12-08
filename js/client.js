// Interactive controls for Direction B:
// mobile menu (with Esc/outside-click), active nav tracking,
// smooth NDA accordion disclosures, 01-08 Work Stage switcher, and endorsement tabs.
document.addEventListener('DOMContentLoaded', function () {
  var navToggle = document.querySelector('.nav-toggle');
  var siteNav = document.getElementById('site-nav');
  var navLinks = document.querySelectorAll('.site-nav a[href^="#"]');

  // 1. Mobile Navigation Drawer
  function closeNav(returnFocus) {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute('aria-expanded', 'false');
    siteNav.classList.remove('is-open');
    navToggle.textContent = 'Menu';
    if (returnFocus) navToggle.focus();
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
      navToggle.textContent = expanded ? 'Menu' : 'Close';
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        closeNav(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeNav(true);
      }
    });

    document.addEventListener('click', function (e) {
      if (siteNav.classList.contains('is-open') && !siteNav.contains(e.target) && !navToggle.contains(e.target)) {
        closeNav(false);
      }
    });
  }

  // 2. Active Section Nav Highlight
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

  // 3. NDA Accordion Disclosures
  var ndaRows = document.querySelectorAll('.nda-row');
  ndaRows.forEach(function (row) {
    var btn = row.querySelector('.nda-trigger');
    var icon = row.querySelector('.nda-icon');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var willOpen = !row.classList.contains('is-open');
      row.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      if (icon) icon.textContent = willOpen ? '−' : '+';
    });
  });

  // 4. Interactive 01-08 Work Stage
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var railButtons = Array.prototype.slice.call(document.querySelectorAll('.rail-item'));
  var stageViewer = document.getElementById('stage-viewer');
  var stageCounter = document.getElementById('stage-counter');
  var stageVideo = document.getElementById('stage-video');
  var stageImage = document.getElementById('stage-image');
  var stageToggle = document.getElementById('stage-media-toggle');
  var stageNum = document.getElementById('stage-num');
  var stageLogo = document.getElementById('stage-logo');
  var stageRole = document.getElementById('stage-role');
  var stageTitle = document.getElementById('stage-title');
  var stageSummary = document.getElementById('stage-summary');
  var stageProof = document.getElementById('stage-proof');
  var stageLink = document.getElementById('stage-link');
  var prevBtn = document.getElementById('stage-prev');
  var nextBtn = document.getElementById('stage-next');

  var activeIndex = 0;
  var userPausedVideo = false;
  var stageInView = false;

  function syncVideoButton(playing) {
    if (!stageToggle) return;
    stageToggle.setAttribute('data-state', playing ? 'playing' : 'paused');
    stageToggle.textContent = playing ? 'Pause' : 'Play';
  }

  function applyStageItem(idx, shouldPlay) {
    var btn = railButtons[idx];
    if (!btn || !stageViewer) return;
    activeIndex = idx;

    railButtons.forEach(function (item, i) {
      var active = i === idx;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
      var arrow = item.querySelector('.rail-arrow');
      if (arrow) arrow.textContent = active ? '→' : '↗';
    });

    var num = btn.getAttribute('data-num');
    var title = btn.getAttribute('data-title');
    var role = btn.getAttribute('data-role');
    var type = btn.getAttribute('data-type');
    var src = btn.getAttribute('data-src');
    var poster = btn.getAttribute('data-poster');
    var logo = btn.getAttribute('data-logo');
    var logoW = btn.getAttribute('data-logo-w');
    var logoH = btn.getAttribute('data-logo-h');
    var logoAlt = btn.getAttribute('data-logo-alt');
    var summary = btn.getAttribute('data-summary');
    var proof = btn.getAttribute('data-proof');
    var href = btn.getAttribute('data-href');
    var linkLabel = btn.getAttribute('data-link-label');

    stageViewer.classList.add('is-switching');
    window.setTimeout(function () {
      if (stageCounter) stageCounter.textContent = 'INTERACTIVE STAGE [' + num + ' / 08]';
      if (stageNum) stageNum.textContent = num;
      if (stageRole) stageRole.textContent = role;
      if (stageTitle) stageTitle.textContent = title;
      if (stageSummary) stageSummary.textContent = summary;
      if (stageProof) stageProof.textContent = proof;
      if (stageLogo && logo) {
        stageLogo.src = logo;
        stageLogo.alt = logoAlt || '';
        if (logoW) stageLogo.width = parseInt(logoW, 10);
        if (logoH) stageLogo.height = parseInt(logoH, 10);
      }
      if (stageLink) {
        stageLink.href = href;
        stageLink.textContent = linkLabel + ' ↗';
      }

      if (type === 'video' && stageVideo && stageImage && stageToggle) {
        stageImage.hidden = true;
        stageVideo.hidden = false;
        stageToggle.hidden = false;
        if (stageVideo.getAttribute('src') !== src) {
          stageVideo.setAttribute('src', src);
        }
        stageVideo.setAttribute('poster', poster || '');
        stageVideo.setAttribute('aria-label', title + ' product preview');
        if (shouldPlay && !prefersReduced && !userPausedVideo) {
          var p = stageVideo.play();
          if (p && p.catch) p.catch(function () {});
          syncVideoButton(true);
        } else {
          stageVideo.pause();
          syncVideoButton(false);
        }
      } else if (stageVideo && stageImage && stageToggle) {
        stageVideo.pause();
        stageVideo.hidden = true;
        stageToggle.hidden = true;
        stageImage.hidden = false;
        stageImage.src = src;
        stageImage.alt = title + ' preview';
      }

      stageViewer.classList.remove('is-switching');
    }, prefersReduced ? 0 : 120);
  }

  if (stageToggle && stageVideo) {
    stageToggle.addEventListener('click', function () {
      if (stageVideo.paused) {
        userPausedVideo = false;
        var p = stageVideo.play();
        if (p && p.catch) p.catch(function () {});
        syncVideoButton(true);
      } else {
        userPausedVideo = true;
        stageVideo.pause();
        syncVideoButton(false);
      }
    });
  }

  railButtons.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      userPausedVideo = false;
      applyStageItem(idx, true);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        var next = (idx + 1) % railButtons.length;
        railButtons[next].focus();
        userPausedVideo = false;
        applyStageItem(next, true);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var prev = (idx - 1 + railButtons.length) % railButtons.length;
        railButtons[prev].focus();
        userPausedVideo = false;
        applyStageItem(prev, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        railButtons[0].focus();
        userPausedVideo = false;
        applyStageItem(0, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        var last = railButtons.length - 1;
        railButtons[last].focus();
        userPausedVideo = false;
        applyStageItem(last, true);
      }
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      userPausedVideo = false;
      applyStageItem((activeIndex - 1 + railButtons.length) % railButtons.length, true);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      userPausedVideo = false;
      applyStageItem((activeIndex + 1) % railButtons.length, true);
    });
  }

  if (stageViewer && stageVideo && !prefersReduced && 'IntersectionObserver' in window) {
    var stageObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        stageInView = entry.isIntersecting;
        if (stageVideo.hidden || userPausedVideo) return;
        if (stageInView) {
          var p = stageVideo.play();
          if (p && p.catch) p.catch(function () {});
          syncVideoButton(true);
        } else if (!stageVideo.paused) {
          stageVideo.pause();
          syncVideoButton(false);
        }
      });
    }, { threshold: 0.35 });
    stageObserver.observe(stageViewer);
  }

  // 5. Endorsement Perspective Filter Tabs
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var quotesGrid = document.querySelector('.quotes-grid');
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

  function applyFilter(btn) {
    var filter = btn.getAttribute('data-filter');
    filterButtons.forEach(function (b) {
      var active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if (quotesGrid && !prefersReduced) {
      quotesGrid.classList.add('is-filtering');
      window.setTimeout(function () {
        quoteCards.forEach(function (card) {
          var match = filter === 'all' || card.getAttribute('data-group') === filter;
          card.classList.toggle('is-hidden', !match);
        });
        updateQuoteSpan();
        quotesGrid.classList.remove('is-filtering');
      }, 100);
    } else {
      quoteCards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-group') === filter;
        card.classList.toggle('is-hidden', !match);
      });
      updateQuoteSpan();
    }
  }

  updateQuoteSpan();

  filterButtons.forEach(function (btn, idx) {
    btn.addEventListener('click', function () {
      applyFilter(btn);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        var next = filterButtons[(idx + 1) % filterButtons.length];
        next.focus();
        applyFilter(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        var prev = filterButtons[(idx - 1 + filterButtons.length) % filterButtons.length];
        prev.focus();
        applyFilter(prev);
      }
    });
  });
});
