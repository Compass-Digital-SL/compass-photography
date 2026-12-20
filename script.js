// HALFSTOP — a Compass Digital concept page. No build step except the 3D bundle (see README).

// Contact details: Compass Digital's own, as on file for every concept page. Empty strings show "to be added".
const CONFIG = {
  brand: 'HALFSTOP',
  whatsapp: '94763651998',
  whatsappDisplay: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka'
};

const CHAPTERS = 7;            // hero + six lighting steps
const FRAMES = { shoots: 7, prints: 8, book: 9 };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const pexels = (id, w) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

/* ---------- Contact lines ---------- */
function renderContact() {
  const box = $('#contact-lines');
  if (!box) return;
  const lines = [];
  lines.push(CONFIG.whatsapp ? `<a href="https://wa.me/${CONFIG.whatsapp}" rel="noopener" target="_blank">WhatsApp ${CONFIG.whatsappDisplay}</a>` : 'WhatsApp: to be added');
  lines.push(CONFIG.email ? `<a href="mailto:${CONFIG.email}">${CONFIG.email}</a>` : 'Email: to be added');
  lines.push(CONFIG.address || 'Address: to be added');
  box.innerHTML = lines.join('<br>');
}

/* ---------- Top plate: frame counter and film-strip menu ---------- */
const counter = $('#counter');
let shownFrame = -1;
function setFrame(n) {
  if (n === shownFrame) return;
  shownFrame = n;
  counter.textContent = String(n).padStart(2, '0');
  if (!reduceMotion) counter.animate([{ transform: 'translateY(-60%)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
  $$('.strip__frames a').forEach((a) => a.setAttribute('aria-current', String(Number(a.dataset.frame) === n)));
}

function initMenu() {
  const lever = $('#lever'), strip = $('#strip');
  const close = (focusLever) => { strip.hidden = true; lever.setAttribute('aria-expanded', 'false'); if (focusLever) lever.focus(); };
  lever.addEventListener('click', () => {
    const open = strip.hidden;
    strip.hidden = !open;
    lever.setAttribute('aria-expanded', String(open));
    if (open) {
      const cur = $('.strip__frames a[aria-current="true"]') || $('.strip__frames a');
      cur.focus({ preventScroll: true });
      cur.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !strip.hidden) close(true); });
  strip.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const n = Number(a.dataset.frame);
    close(false);
    if (root.classList.contains('is-3d') && n <= 6) { e.preventDefault(); goToChapter(n); }
  });
}

/* ---------- Story: scroll drives the studio ---------- */
let studio = null;
let storyP = 0;
let needsRender = true;
let stageVisible = true;
const stage = $('#stage'), story = $('#story');
const chapters = $$('.ch');

function storyProgress() {
  const r = story.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span > 0 ? clamp(-r.top / span) * CHAPTERS : 0;
}

function goToChapter(n) {
  const top = story.getBoundingClientRect().top + scrollY;
  const span = story.offsetHeight - innerHeight;
  const y = n === 0 ? top : top + span * ((n + 0.3) / CHAPTERS);
  scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
}

function frameRect() {
  // The viewfinder: a 3:2 frame on wide screens, 4:5 on tall ones, centred a little above the middle.
  const w = innerWidth, h = innerHeight;
  const tall = h > w;
  const fw = tall ? w * 0.78 : Math.min(w * 0.56, h * 0.62 * 1.5);
  const fh = tall ? fw * 1.25 : fw / 1.5;
  return { top: (h - fh) * 0.42, left: (w - fw) / 2, width: fw, height: fh };
}

function applyStory() {
  const P = storyP;
  const c = Math.min(Math.floor(P), CHAPTERS - 1);
  const l = P - c;

  const heroV = 1 - smooth(ramp(P, 0.35, 0.85));
  root.style.setProperty('--hero', heroV.toFixed(3));
  $('.hero').style.visibility = heroV > 0.02 ? 'visible' : 'hidden';

  const fr = frameRect();
  stage.style.setProperty('--vt', fr.top + 'px');
  stage.style.setProperty('--vl', fr.left + 'px');
  stage.style.setProperty('--vw', fr.width + 'px');
  stage.style.setProperty('--vh', fr.height + 'px');

  let vf = 0, exp = '';
  chapters.forEach((ch) => {
    const k = Number(ch.dataset.ch);
    const s = ch.style;
    if (k !== c) {
      s.setProperty('--card', 0); s.setProperty('--po', 0);
      ch.classList.remove('is-on');
      return;
    }
    ch.classList.add('is-on');
    const card = ramp(l, 0.06, 0.16) * (1 - ramp(l, 0.56, 0.66));
    s.setProperty('--card', card.toFixed(3));
    $('.ch__panel', ch).style.visibility = card > 0.01 ? 'visible' : 'hidden';
    vf = ramp(l, 0.46, 0.54) * (1 - ramp(l, 0.66, 0.74));
    exp = ch.querySelector('.ch__photo').dataset.exp || '';
    const open = smooth(ramp(l, 0.52, 0.82));
    const po = ramp(l, 0.52, 0.57) * (1 - ramp(l, 0.88, 0.98));
    const w = innerWidth, h = innerHeight;
    const inset = (v) => (v * (1 - open)).toFixed(1) + 'px';
    s.setProperty('--ct', inset(fr.top));
    s.setProperty('--cl', inset(fr.left));
    s.setProperty('--cr', inset(w - fr.left - fr.width));
    s.setProperty('--cb', inset(h - fr.top - fr.height));
    s.setProperty('--cround', (10 * (1 - open)).toFixed(1) + 'px');
    s.setProperty('--po', po.toFixed(3));
    s.setProperty('--ps', (1.28 - 0.28 * smooth(ramp(l, 0.52, 0.9))).toFixed(4));
  });
  stage.style.setProperty('--vf', vf.toFixed(3));
  $('#vf-exp').textContent = exp;

  const flash = c === 6 ? ramp(l, 0.36, 0.42) * (1 - ramp(l, 0.42, 0.6)) : 0;
  stage.style.setProperty('--flash', (flash * 0.85).toFixed(3));

  if (studio) {
    const st = studio.state;
    st.cam = c === 0 ? 0 : (c - 1) + smooth(ramp(l, 0, 0.4));
    st.lamp = 0.25 + 0.75 * ramp(P, 1.05, 1.35);
    st.key = ramp(P, 2.15, 2.45);
    st.fill = ramp(P, 3.15, 3.45);
    st.rim = ramp(P, 4.15, 4.45);
    st.bg = ramp(P, 5.1, 5.35);
    st.gel = ramp(P, 5.2, 5.45);
    st.flash = flash;
    needsRender = true;
  }
  if (story.getBoundingClientRect().bottom > innerHeight * 0.5) setFrame(c);
}

function onScroll() {
  if (root.classList.contains('is-3d')) {
    storyP = storyProgress();
    applyStory();
  }
  updatePrints();
  updateSectionFrame();
}

function updateSectionFrame() {
  const mid = innerHeight * 0.5;
  let frame = null;
  for (const [id, n] of Object.entries(FRAMES)) {
    const r = document.getElementById(id).getBoundingClientRect();
    if (r.top < mid && r.bottom > mid) frame = n;
  }
  if (frame !== null) setFrame(frame);
  else if (!root.classList.contains('is-3d')) {
    const r = story.getBoundingClientRect();
    if (r.bottom > mid) {
      const n = $$('.ch').filter((ch) => ch.getBoundingClientRect().top < mid).length;
      setFrame(n);
    }
  }
}

function initPointer() {
  if (!matchMedia('(hover: hover)').matches) return;
  stage.addEventListener('pointermove', (e) => {
    if (!studio || e.pointerType === 'touch') return;
    studio.state.yaw = (e.clientX / innerWidth - 0.5) * 2;
    studio.state.pitch = (e.clientY / innerHeight - 0.5) * -1;
    needsRender = true;
  });
}

function loop() {
  if (studio && needsRender && stageVisible) { studio.render(); needsRender = false; }
  requestAnimationFrame(loop);
}

async function startStudio() {
  if (!root.classList.contains('is-3d')) return;
  try {
    const { createStudio } = await import('./assets/js/studio.js');
    studio = createStudio($('#studio'), { mobile: innerWidth < 768 });
    window.__halfstopReady = true;
    new IntersectionObserver(([e]) => { stageVisible = e.isIntersecting; if (stageVisible) needsRender = true; }).observe(stage);
    addEventListener('resize', () => { studio.resize(); applyStory(); needsRender = true; });
    initPointer();
    applyStory();
    requestAnimationFrame(loop);
  } catch (err) {
    console.warn('3D studio unavailable, showing the still version.', err);
    root.classList.remove('is-3d');
    $$('.ch, .ch__panel, .hero').forEach((el) => el.removeAttribute('style'));
  }
}

/* ---------- Shoots: tabs switch the lighting plot ---------- */
function initShoots() {
  const tabs = $$('.shoots__tabs [role="tab"]');
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    $$('.plot__set').forEach((g) => { g.hidden = g.dataset.set !== tab.dataset.plot; });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      else if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
      else if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
}

/* ---------- Prints: lines slide with scroll, prints swing with its speed ---------- */
const lines = $$('.line');
let lastY = scrollY, sway = 0, swayRaf = 0;
function updatePrints() {
  const sec = $('#prints');
  const r = sec.getBoundingClientRect();
  const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
  if (!reduceMotion) {
    lines.forEach((line) => {
      const list = $('.line__prints', line);
      const over = Math.max(0, list.scrollWidth - innerWidth + 80);
      const x = line.dataset.line === 'a' ? -over * p : -over * (1 - p);
      list.style.setProperty('--slide', x.toFixed(1) + 'px');
    });
    const v = scrollY - lastY;
    lastY = scrollY;
    if (r.top < innerHeight && r.bottom > 0) {
      sway = clamp(sway + v * 0.05, -7, 7);
      if (!swayRaf) swayRaf = requestAnimationFrame(settle);
    }
  }
}
function settle() {
  sway *= 0.9;
  lines.forEach((l) => l.style.setProperty('--sway', sway.toFixed(2) + 'deg'));
  swayRaf = Math.abs(sway) > 0.05 ? requestAnimationFrame(settle) : 0;
}
function initViewer() {
  const dlg = $('#viewer'), img = $('#viewer-img');
  $$('.print').forEach((b) => b.addEventListener('click', () => {
    const small = $('img', b);
    img.src = pexels(b.dataset.full, 1600);
    img.width = Number(b.dataset.w); img.height = Number(b.dataset.h);
    img.alt = small.alt;
    if (dlg.showModal) dlg.showModal(); else window.open(img.src, '_blank', 'noopener');
  }));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

/* ---------- Booking: the instant camera ---------- */
const dateFmt = {
  wd: new Intl.DateTimeFormat('en-GB', { weekday: 'short' }),
  mon: new Intl.DateTimeFormat('en-GB', { month: 'short' }),
  full: new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
};
let pickedDay = null;
let people = 1;

function buildDays() {
  const box = $('#days');
  const today = new Date();
  for (let i = 1; i <= 42; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'day';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', dateFmt.full.format(d));
    b.innerHTML = `<small>${dateFmt.wd.format(d)}</small><strong>${d.getDate()}</strong><small>${dateFmt.mon.format(d)}</small>`;
    b.addEventListener('click', () => {
      $$('.day', box).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      pickedDay = d;
      $('#err-day').hidden = true;
    });
    box.appendChild(b);
  }
}

function initCamera() {
  const form = $('#book-form');
  const disc = $('#dial-disc');
  const readout = $('#mode-readout');
  const turn = () => {
    const checked = $('input[name="shoot"]:checked', form);
    const i = Number(checked.closest('.dial__opt').style.getPropertyValue('--i'));
    disc.style.setProperty('--rot', (-i * 72) + 'deg');
    readout.textContent = checked.value;
  };
  const modes = $$('input[name="shoot"]', form);
  modes.forEach((r) => r.addEventListener('change', turn));
  $('#turn-dial').addEventListener('click', () => {
    const i = modes.findIndex((r) => r.checked);
    modes[(i + 1) % modes.length].checked = true;
    turn();
  });
  turn();

  $$('input[name="where"]', form).forEach((r) => r.addEventListener('change', () => {
    $('#place-field').hidden = $('input[name="where"]:checked', form).value !== 'On location';
  }));

  $$('.stepper [data-step]').forEach((b) => b.addEventListener('click', () => {
    people = clamp(people + Number(b.dataset.step), 1, 60);
    $('#people').textContent = people;
  }));

  const fieldErr = (input, id, bad) => {
    input.setAttribute('aria-invalid', String(bad));
    $(id).hidden = !bad;
    return bad;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name, phone = form.elements.phone;
    const badName = fieldErr(name, '#err-name', name.value.trim().length < 2);
    const badPhone = fieldErr(phone, '#err-phone', phone.value.replace(/\D/g, '').length < 7);
    const badDay = !pickedDay;
    $('#err-day').hidden = !badDay;
    if (badDay) { $('#days .day').focus(); return; }
    if (badName) { name.focus(); return; }
    if (badPhone) { phone.focus(); return; }

    const shoot = $('input[name="shoot"]:checked', form).value;
    const time = $('input[name="time"]:checked', form).value;
    const where = $('input[name="where"]:checked', form).value;
    const place = form.elements.place.value.trim();
    const note = form.elements.note.value.trim();
    const rows = [
      `${CONFIG.brand} · shoot request`,
      '',
      `Shoot   ${shoot}`,
      `Day     ${dateFmt.full.format(pickedDay)}, ${time.toLowerCase()}`,
      `Where   ${where}${where === 'On location' && place ? ': ' + place : ''}`,
      `People  ${people}`,
      `Name    ${name.value.trim()}`,
      `Phone   ${phone.value.trim()}`
    ];
    if (note) rows.push(`Note    ${note}`);
    rows.push('', 'Request only, sent from a Compass Digital concept page.');
    const text = rows.join('\n');

    $('#printout-text').textContent = text;
    const set = { Wedding: 'wedding', Portrait: 'portrait', Product: 'product', Event: 'event', Family: 'portrait' }[shoot];
    const src = $(`.plot__set[data-set="${set}"]`);
    const plot = $('#printout-plot');
    plot.setAttribute('viewBox', '20 20 360 300');
    plot.innerHTML = src ? src.innerHTML : '';

    const wa = $('#send-wa'), mail = $('#send-mail');
    if (CONFIG.whatsapp) wa.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`; else wa.hidden = true;
    if (CONFIG.email) mail.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`${CONFIG.brand} shoot request: ${shoot}`)}&body=${encodeURIComponent(text)}`; else mail.hidden = true;

    const cam = $('.cam');
    cam.classList.remove('is-firing'); void cam.offsetWidth; cam.classList.add('is-firing');
    const paper = $('#printout-paper');
    paper.hidden = false;
    paper.classList.remove('is-ejecting', 'is-developed'); void paper.offsetWidth;
    paper.classList.add('is-ejecting');
    setTimeout(() => paper.classList.add('is-developed'), 120);
    setTimeout(() => {
      paper.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      wa.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 700);
  });

  $('#reshoot').addEventListener('click', () => {
    $('#printout-paper').hidden = true;
    $('#shutter').focus();
  });
}

/* ---------- Start (last, after every constant above exists) ---------- */
function start() {
  renderContact();
  initMenu();
  initShoots();
  initViewer();
  buildDays();
  initCamera();
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; onScroll(); });
  }, { passive: true });
  onScroll();
  startStudio();
}

start();
