import { Scene3D } from './scene3d.js';
import { setupPassStudio } from './badge.js';
import { eventData } from './data.js';
import { sound } from './audio.js';
import confetti from 'canvas-confetti';

function initApp() {
  // 1. Initialize 3D Scene
  const container = document.getElementById('webgl-container');
  const scene3d = new Scene3D(container);

  // 2. Initialize 3D Pass Studio
  setupPassStudio();

  // 3. Countdown Timer
  setupCountdown();

  // 4. Render Dynamic Content
  renderEventHighlights(scene3d);
  renderSchedule();
  renderAwards();
  renderZones(scene3d);
  setupPoll();

  // 5. Setup Interactive Controls & Event Listeners
  setupHeaderControls(scene3d);
  setupScrollytelling(scene3d);
  setupModal();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

// ========================================================
// COUNTDOWN TIMER
// ========================================================
function setupCountdown() {
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-minutes');
  const secsEl = document.getElementById('cd-seconds');

  const targetDate = new Date(eventData.countdownTarget).getTime();

  function update() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minsEl) minsEl.textContent = '00';
      if (secsEl) secsEl.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
    if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

// ========================================================
// RENDER EVENT HIGHLIGHTS
// ========================================================
function renderEventHighlights(scene3d) {
  const container = document.getElementById('events-lineup-container');
  if (!container) return;

  container.innerHTML = eventData.highlights.map(evt => `
    <article class="event-card glass-card" data-event-id="${evt.id}">
      <div>
        <div class="event-badge-tag">${evt.badge}</div>
        <h3 class="event-title">${evt.title}</h3>
        <div class="event-time">⏱️ ${evt.time}</div>
        <p class="event-desc">${evt.desc}</p>
      </div>
      <div class="event-footer-action">
        <span>View Details & Artist Lineup</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </div>
    </article>
  `).join('');

  container.querySelectorAll('.event-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-event-id');
      const item = eventData.highlights.find(e => e.id === id);
      if (item) {
        sound.playChime(659.25);
        openEventModal({
          title: item.title,
          tag: item.tag,
          meta: item.time,
          desc: item.desc,
          speaker: `Official Production by VIT Mauritius Student Council & Cultural Directorate`
        });
      }
    });
  });
}

// ========================================================
// RENDER SCHEDULE & TIMELINE
// ========================================================
let activeDayIndex = 0;
let activeCategory = 'all';

function renderSchedule() {
  const timelineContainer = document.getElementById('timeline-events-container');
  const dayTabs = document.querySelectorAll('.tab-btn');
  const filterPills = document.querySelectorAll('.filter-pill');

  function renderList() {
    if (!timelineContainer) return;
    const currentDay = eventData.schedule[activeDayIndex];
    let filteredEvents = currentDay.events;

    if (activeCategory !== 'all') {
      filteredEvents = filteredEvents.filter(e => e.category === activeCategory);
    }

    if (filteredEvents.length === 0) {
      timelineContainer.innerHTML = `
        <div class="glass-card" style="text-align: center; padding: 40px; color: var(--text-muted);">
          No events found for this filter on ${currentDay.day}.
        </div>
      `;
      return;
    }

    timelineContainer.innerHTML = filteredEvents.map(e => `
      <div class="timeline-row glass-card" data-title="${e.title}" data-time="${e.time}" data-loc="${e.location}" data-cat="${e.category}" data-speaker="${e.speaker}">
        <div class="timeline-time">${e.time}</div>
        <div class="timeline-info">
          <h4>${e.title}</h4>
          <div class="timeline-meta">📍 ${e.location} • 🎙️ ${e.speaker}</div>
        </div>
        <div class="timeline-tag">${e.category}</div>
      </div>
    `).join('');

    timelineContainer.querySelectorAll('.timeline-row').forEach(row => {
      row.addEventListener('click', () => {
        sound.playChime(523.25);
        openEventModal({
          title: row.dataset.title,
          tag: row.dataset.cat,
          meta: `${row.dataset.time} • ${row.dataset.loc}`,
          desc: `Join the audience at ${row.dataset.loc} for ${row.dataset.title}. Seats and delegate viewing pods available on a first-come basis.`,
          speaker: `Featuring: ${row.dataset.speaker}`
        });
      });
    });
  }

  dayTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      dayTabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeDayIndex = parseInt(btn.dataset.dayIndex, 10);
      sound.playChime(440);
      renderList();
    });
  });

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.cat;
      sound.playChime(493.88);
      renderList();
    });
  });

  renderList();
}

// ========================================================
// RENDER AWARDS
// ========================================================
function renderAwards() {
  const container = document.getElementById('awards-container');
  if (!container) return;

  container.innerHTML = eventData.awards.map(award => `
    <div class="award-card glass-card">
      <div class="award-icon-wrap">🏆</div>
      <div class="award-patron">${award.patron}</div>
      <h3 class="award-title">${award.title}</h3>
      <div class="award-category-pill">${award.category}</div>
      <p class="award-desc">${award.description}</p>
      <div class="award-meta-row">
        <span class="award-program">🎓 ${award.program}</span>
        <span class="award-recipient">🌟 ${award.recipient}</span>
      </div>
      <a href="${award.url}" target="_blank" rel="noopener noreferrer" class="award-link-official">
        <span>Official Program Link on vitmauritius.mu</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>
      </a>
    </div>
  `).join('');
}

// ========================================================
// RENDER ISLAND ZONES & 3D INTERACTION
// ========================================================
function renderZones(scene3d) {
  const container = document.getElementById('zones-selector-container');
  if (!container) return;

  container.innerHTML = eventData.zones.map(zone => `
    <div class="zone-selector-card glass-card" data-zone-id="${zone.id}">
      <div class="zone-pin">📍</div>
      <h3 class="zone-name">${zone.name}</h3>
      <p class="zone-desc">${zone.desc}</p>
      <div class="zone-action">✨ Focus 3D Camera →</div>
    </div>
  `).join('');

  container.querySelectorAll('.zone-selector-card').forEach(card => {
    card.addEventListener('click', () => {
      container.querySelectorAll('.zone-selector-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const id = card.dataset.zoneId;
      const zone = eventData.zones.find(z => z.id === id);
      if (zone) {
        scene3d.highlightZone(zone);
      }
    });
  });
}

// ========================================================
// STUDENT CHOICE POLL
// ========================================================
function setupPoll() {
  const pollBtns = document.querySelectorAll('.poll-btn');
  const statusNote = document.getElementById('poll-status-note');
  let hasVoted = false;

  const counts = [420, 310, 180, 90];

  pollBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (hasVoted) return;
      hasVoted = true;

      counts[idx] += 45;
      const total = counts.reduce((a, b) => a + b, 0);

      counts.forEach((val, i) => {
        const pct = Math.round((val / total) * 100);
        const pctEl = document.getElementById(`poll-pct-${i}`);
        const fillEl = document.getElementById(`poll-fill-${i}`);
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (fillEl) fillEl.style.width = `${pct}%`;
      });

      sound.playCelebrationChord();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });

      if (statusNote) {
        statusNote.innerHTML = '🎉 <strong>Vote recorded!</strong> Thank you for supporting your campus peers.';
        statusNote.style.color = 'var(--accent-cyan)';
      }
    });
  });
}

// ========================================================
// HEADER CONTROLS (DARK MODE, FIREWORKS, SOUND, THEME, MOTION)
// ========================================================
function setupHeaderControls(scene3d) {
  // 1. Dark Mode / Light Mode Toggle (Requirement 1 & Modern Web Guidance)
  const dmToggle = document.getElementById('btn-darkmode-toggle');
  const dmIcon = document.getElementById('darkmode-icon');
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');

  function applyDarkMode(isDark, animate = true) {
    if (dmIcon) dmIcon.textContent = isDark ? '🌙' : '☀️';
    if (dmToggle) dmToggle.setAttribute('title', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    document.documentElement.setAttribute('data-theme-mode', isDark ? 'dark' : 'light');
    if (metaColorScheme) metaColorScheme.content = isDark ? 'dark' : 'light';
    try {
      localStorage.setItem('color-scheme', isDark ? 'dark' : 'light');
    } catch (e) {}

    // Synchronize 3D lighting with theme (Cyber Night for dark, Solar Lagoon for light)
    scene3d.applyTheme(isDark ? 'cyber' : 'solar', animate);
  }

  // Check initial mode from localStorage or system preference
  const savedMode = localStorage.getItem('color-scheme');
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const initialIsDark = savedMode ? (savedMode === 'dark') : !prefersLight;
  applyDarkMode(initialIsDark, false);

  if (dmToggle) {
    dmToggle.addEventListener('click', () => {
      const currentIsDark = document.documentElement.getAttribute('data-theme-mode') === 'dark';
      const nextIsDark = !currentIsDark;
      applyDarkMode(nextIsDark, true);
      sound.playChime(nextIsDark ? 440 : 880);
    });
  }

  // 2. Swoop 3D Camera to Campus Building Button
  const focusBuildingBtn = document.getElementById('btn-focus-3d-building');
  if (focusBuildingBtn) {
    focusBuildingBtn.addEventListener('click', () => {
      scene3d.navigateToSection('campus');
      sound.playChime(700);
      const targetSec = document.getElementById('campus-block-section');
      if (targetSec) targetSec.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Firework triggers
  const fwBtn = document.getElementById('btn-firework');
  const heroFwBtn = document.getElementById('btn-hero-fireworks');

  function triggerFirework() {
    scene3d.launchFirework();
    confetti({
      particleCount: 40,
      spread: 50,
      origin: { y: 0.3 }
    });
  }

  if (fwBtn) fwBtn.addEventListener('click', triggerFirework);
  if (heroFwBtn) heroFwBtn.addEventListener('click', triggerFirework);

  // Sound Engine
  const soundBtn = document.getElementById('btn-sound');
  const soundIcon = document.getElementById('sound-icon');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      const isAudible = sound.toggleMute();
      if (isAudible) {
        soundIcon.textContent = '🔊';
        soundBtn.classList.add('sound-active');
      } else {
        soundIcon.textContent = '🔇';
        soundBtn.classList.remove('sound-active');
      }
    });
  }

  // Motion Pause / Resume (WCAG 2.2.2 compliance)
  const motionBtn = document.getElementById('btn-motion');
  const motionIcon = document.getElementById('motion-icon');
  if (motionBtn) {
    motionBtn.addEventListener('click', () => {
      const isRunning = scene3d.toggleMotion();
      if (isRunning) {
        motionIcon.textContent = '⏸️';
        motionBtn.setAttribute('title', 'Pause 3D Motion');
      } else {
        motionIcon.textContent = '▶️';
        motionBtn.setAttribute('title', 'Play 3D Motion');
      }
      sound.playChime(500);
    });
  }

  // Theme Dropdown Toggle
  const themeToggle = document.getElementById('btn-theme-toggle');
  const themeMenu = document.getElementById('theme-menu');
  if (themeToggle && themeMenu) {
    themeToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      themeMenu.classList.toggle('hidden');
      sound.playChime(600);
    });

    document.addEventListener('click', (e) => {
      if (!themeMenu.contains(e.target) && e.target !== themeToggle) {
        themeMenu.classList.add('hidden');
      }
    });

    themeMenu.querySelectorAll('.theme-option').forEach(opt => {
      opt.addEventListener('click', () => {
        const themeId = opt.dataset.themeId;
        scene3d.applyTheme(themeId, true);
        document.body.setAttribute('data-theme', themeId);
        themeMenu.classList.add('hidden');
        sound.playChime(750);
      });
    });
  }
}

// ========================================================
// SCROLLYTELLING & CAMERA WAYPOINTS
// ========================================================
function setupScrollytelling(scene3d) {
  const sections = document.querySelectorAll('.section-panel');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const secId = entry.target.dataset.section;
        if (secId) {
          scene3d.navigateToSection(secId);

          navLinks.forEach(link => {
            if (link.dataset.nav === secId) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      }
    });
  }, {
    threshold: 0.35
  });

  sections.forEach(s => observer.observe(s));
}

// ========================================================
// MODAL DIALOG
// ========================================================
function setupModal() {
  const dialog = document.getElementById('event-dialog');
  const closeBtn = document.getElementById('modal-close-btn');
  const dismissBtn = document.getElementById('modal-dismiss-btn');
  const calBtn = document.getElementById('modal-calendar-btn');

  function closeModal() {
    if (dialog) dialog.close();
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (dismissBtn) dismissBtn.addEventListener('click', closeModal);

  if (dialog) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeModal();
    });
  }

  if (calBtn) {
    calBtn.addEventListener('click', () => {
      sound.playChime(800);
      calBtn.textContent = '✓ Saved to Calendar!';
      setTimeout(() => {
        calBtn.textContent = 'Add to Calendar';
        closeModal();
      }, 1400);
    });
  }
}

function openEventModal(data) {
  const dialog = document.getElementById('event-dialog');
  if (!dialog) return;

  const titleEl = document.getElementById('modal-event-title');
  const tagEl = document.getElementById('modal-event-tag');
  const metaEl = document.getElementById('modal-event-meta');
  const descEl = document.getElementById('modal-event-desc');
  const speakerEl = document.getElementById('modal-event-speaker');

  if (titleEl) titleEl.textContent = data.title;
  if (tagEl) tagEl.textContent = data.tag;
  if (metaEl) metaEl.textContent = data.meta;
  if (descEl) descEl.textContent = data.desc;
  if (speakerEl) speakerEl.textContent = data.speaker;

  dialog.showModal();
}
