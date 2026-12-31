// iBOY Technologies — Hub Interactivity
document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const menuBtn = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('open');
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Services division filter
  const serviceTabs = document.querySelectorAll('[data-service-tab]');
  const serviceCards = document.querySelectorAll('[data-service-cat]');

  serviceTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-service-tab');
      serviceTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      serviceCards.forEach((card) => {
        const cardCat = card.getAttribute('data-service-cat');
        card.classList.toggle('hidden', cat !== 'all' && cardCat !== cat);
      });
    });
  });

  // Technical arsenal filter
  const skillTabs = document.querySelectorAll('[data-skill-tab]');
  const skillChips = document.querySelectorAll('[data-skill-cat]');

  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-skill-tab');
      skillTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      skillChips.forEach((chip) => {
        const chipCat = chip.getAttribute('data-skill-cat');
        chip.classList.toggle('hidden', cat !== 'all' && chipCat !== cat);
      });
    });
  });

  // Contact form -> clean mailto handoff
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name')?.value.trim() || '';
      const email = document.getElementById('email')?.value.trim() || '';
      const subject = document.getElementById('subject')?.value.trim() || 'Project Inquiry';
      const message = document.getElementById('message')?.value.trim() || '';

      if (!name || !email || !message) {
        if (formStatus) formStatus.textContent = 'Please fill in your name, email, and message.';
        return;
      }

      const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailto = `mailto:boyidanug@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;

      if (formStatus) {
        formStatus.textContent = 'Opening your email client to send to boyidanug@gmail.com…';
      }
      contactForm.reset();
    });
  }

  // Scroll-scrubbing engine (page progress, viewport element scrub, sticky journey chapters)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrubTargets = Array.from(document.querySelectorAll('[data-scrub]'));
  const journeySection = document.getElementById('journey');
  const chapters = Array.from(document.querySelectorAll('.scrub-chapter'));
  const stageStep = document.getElementById('scrubStepPill');
  const stageBadge = document.getElementById('scrubBadge');
  const stageImg = document.getElementById('scrubStageImg');
  const stageTitle = document.getElementById('scrubStageTitle');
  const stageDesc = document.getElementById('scrubStageDesc');
  const stageLink = document.getElementById('scrubStageLink');
  const stageTrack = document.getElementById('scrubSticky');
  const bgVideo = document.getElementById('bgVideo');

  let videoDuration = 0;
  let targetVideoTime = 0;
  let currentVideoTime = 0;
  let videoRafId = null;

  if (bgVideo) {
    bgVideo.pause();
    const initVideoDuration = () => {
      if (Number.isFinite(bgVideo.duration) && bgVideo.duration > 0) {
        videoDuration = bgVideo.duration;
      }
    };
    bgVideo.addEventListener('loadedmetadata', initVideoDuration);
    bgVideo.addEventListener('durationchange', initVideoDuration);
    initVideoDuration();
  }

  function tickVideoScrub() {
    if (!bgVideo || reduceMotion || !videoDuration) {
      videoRafId = null;
      return;
    }
    const diff = targetVideoTime - currentVideoTime;
    if (Math.abs(diff) > 0.008) {
      currentVideoTime += diff * 0.22;
      if (!bgVideo.seeking && bgVideo.readyState >= 2) {
        bgVideo.currentTime = Math.min(Math.max(0, currentVideoTime), Math.max(0, videoDuration - 0.04));
      }
      videoRafId = window.requestAnimationFrame(tickVideoScrub);
    } else {
      currentVideoTime = targetVideoTime;
      if (!bgVideo.seeking && bgVideo.readyState >= 2) {
        bgVideo.currentTime = Math.min(Math.max(0, currentVideoTime), Math.max(0, videoDuration - 0.04));
      }
      videoRafId = null;
    }
  }

  let activeChapterIdx = -1;

  function activateChapter(idx) {
    if (idx === activeChapterIdx || !chapters[idx]) return;
    activeChapterIdx = idx;
    const ch = chapters[idx];
    chapters.forEach((c, i) => c.classList.toggle('is-active', i === idx));

    if (stageStep) stageStep.textContent = ch.dataset.step || `0${idx + 1}`;
    if (stageBadge) stageBadge.textContent = ch.dataset.badge || '';
    if (stageTitle) stageTitle.textContent = ch.dataset.title || '';
    if (stageDesc) stageDesc.textContent = ch.dataset.desc || '';
    if (stageImg && ch.dataset.img) {
      stageImg.src = ch.dataset.img;
      stageImg.alt = ch.dataset.title || 'iBOY Ecosystem';
    }
    if (stageLink) {
      const href = ch.dataset.href || '#hub';
      stageLink.href = href;
      stageLink.textContent = ch.dataset.cta || 'Explore →';
    }
  }

  chapters.forEach((ch, idx) => {
    ch.addEventListener('click', () => {
      activateChapter(idx);
    });
  });

  function updateScrollScrub() {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pageProgress = Math.min(1, Math.max(0, scrollY / maxScroll));
    document.documentElement.style.setProperty('--page-scroll', pageProgress.toFixed(4));

    if (bgVideo && !reduceMotion && videoDuration > 0) {
      targetVideoTime = pageProgress * Math.max(0.1, videoDuration - 0.05);
      if (!videoRafId) {
        videoRafId = window.requestAnimationFrame(tickVideoScrub);
      }
    }

    if (!reduceMotion) {
      const vh = window.innerHeight || 800;
      for (let i = 0; i < scrubTargets.length; i += 1) {
        const el = scrubTargets[i];
        const rect = el.getBoundingClientRect();
        // 0 when entering bottom (0.95*vh), 1 when reaching 0.55*vh
        const raw = (vh * 0.96 - rect.top) / (vh * 0.42);
        const clamped = Math.min(1, Math.max(0, raw));
        el.style.setProperty('--el-scrub', clamped.toFixed(3));
      }
    }

    if (journeySection && chapters.length > 0) {
      const vh = window.innerHeight || 800;
      const rect = journeySection.getBoundingClientRect();
      const total = Math.max(1, rect.height - vh * 0.45);
      const traveled = Math.min(total, Math.max(0, vh * 0.35 - rect.top));
      const journeyProgress = traveled / total;

      if (stageTrack) {
        stageTrack.style.setProperty('--scrub-progress', Math.max(0.12, journeyProgress).toFixed(3));
        stageTrack.style.setProperty('--scrub-local', journeyProgress.toFixed(3));
      }

      // Pick chapter closest to 42% viewport height
      let bestIdx = 0;
      let bestDist = Infinity;
      const targetY = vh * 0.42;
      chapters.forEach((ch, i) => {
        const r = ch.getBoundingClientRect();
        const center = r.top + r.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      activateChapter(bestIdx);
    }
  }

  let rafPending = false;
  function onScrollOrResize() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      updateScrollScrub();
    });
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  updateScrollScrub();
});
