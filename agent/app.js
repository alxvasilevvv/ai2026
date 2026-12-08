/* "Which AI agent are you?" — 8-question quiz with a Stories card. No build step, no backend. */
'use strict';

/* ============================== SETTINGS ============================== */
const CONFIG = {
  // App URL: goes into the QR code and the caption on the card.
  // If left as a placeholder (example.com), the page's own address is used.
  APP_URL: 'https://ai2026.unyly.org/agent/',
  HANDLE: 'alvasilev', // without "@"
  SISTER_URL: 'https://ai2026.unyly.org/', // "Also try: My AI 2026"
  QR_UTM: 'utm_source=ig_story&utm_medium=qr&utm_campaign=agent_quiz',
  DEBUG: /[?&]debug=1/.test(location.search),
};

/* ============================== ANALYTICS ============================== */
/**
 * Analytics stub (no-op). Events: app_open, inapp_browser, quiz_start, answer, back, result_view,
 * share_click, share_done, share_cancel, share_fallback, download, copy_handle, challenge_click,
 * challenge_done, restart, sister_click.
 * Wire it to Plausible or a Supabase "insert only" table the same way as products/ai-wrapped.
 * Never send personal data: only option indexes, the archetype key and utm/ref.
 */
function track(event, props = {}) {
  if (CONFIG.DEBUG) console.debug('[track]', event, props);
}

/* ============================== CONTENT ============================== */
// Archetype keys: researcher, operator, architect, critic, orchestrator, builder, scout, negotiator
const QUESTIONS = [
  {
    id: 'first',
    q: 'A new project lands on your desk. First move?',
    options: [
      { t: 'Read everything that already exists on it', w: { researcher: 3, critic: 1 } },
      { t: 'Sketch the whole system on a whiteboard', w: { architect: 3, orchestrator: 1 } },
      { t: 'Open the editor and start building', w: { builder: 3, operator: 1 } },
      { t: 'Figure out who needs to be in the room', w: { orchestrator: 2, negotiator: 2 } },
    ],
  },
  {
    id: 'tabs',
    q: 'What’s open on your screen right now?',
    options: [
      { t: '40 tabs of sources', s: 'and I’ll read them all', w: { researcher: 2, scout: 2 } },
      { t: 'One tab. One task.', w: { operator: 3 } },
      { t: 'A diagram and a doc', w: { architect: 2, orchestrator: 1 } },
      { t: 'Something half-built on localhost', w: { builder: 3 } },
    ],
  },
  {
    id: 'idea',
    q: 'A friend pitches you their idea. You…',
    options: [
      { t: 'Find the three ways it breaks', w: { critic: 3 } },
      { t: 'Spin five wilder versions of it', w: { scout: 3 } },
      { t: 'Ask who’s going to pay for it', w: { negotiator: 3 } },
      { t: 'Ask how it works at 10× scale', w: { architect: 2, operator: 1 } },
    ],
  },
  {
    id: 'chat',
    q: 'Your superpower in the group chat?',
    options: [
      { t: 'Getting a yes from people who said no', w: { negotiator: 3 } },
      { t: 'Turning chaos into a checklist', w: { operator: 2, orchestrator: 2 } },
      { t: 'Dropping the link nobody else found', w: { scout: 2, researcher: 1 } },
      { t: '“Shipped.” + a screenshot', w: { builder: 3 } },
    ],
  },
  {
    id: 'deadline',
    q: 'Deadline in 2 hours. It’s half done.',
    options: [
      { t: 'Cut scope, ship the core', w: { operator: 2, builder: 2 } },
      { t: 'Split it up and hand out the pieces', w: { orchestrator: 3 } },
      { t: 'Renegotiate the deadline', w: { negotiator: 3 } },
      { t: 'Review what’s done so nothing embarrassing ships', w: { critic: 3 } },
    ],
  },
  {
    id: 'learn',
    q: 'How do you learn something new?',
    options: [
      { t: 'Read the paper, then the footnotes', w: { researcher: 3 } },
      { t: 'Break it until it makes sense', w: { builder: 2, critic: 1 } },
      { t: 'Map how all the pieces connect', w: { architect: 3 } },
      { t: 'Try the weird new tool before anyone else', w: { scout: 3 } },
    ],
  },
  {
    id: 'mistake',
    q: 'You made a mistake at work. What happens next?',
    options: [
      { t: 'I caught it before anyone else did', w: { critic: 2, researcher: 1 } },
      { t: 'Fix it, then add a check so it never repeats', w: { operator: 2, architect: 1 } },
      { t: 'Maybe the mistake is the new direction', w: { scout: 2, builder: 1 } },
      { t: 'I explain it so well people thank me', w: { negotiator: 2, orchestrator: 1 } },
    ],
  },
  {
    id: 'prompt',
    q: 'Your personal system prompt starts with…',
    options: [
      { t: '“Verify before you answer.”', w: { researcher: 2 } },
      { t: '“Get it done. No small talk.”', w: { operator: 2 } },
      { t: '“Design first, then execute.”', w: { architect: 2 } },
      { t: '“Assume something is wrong.”', w: { critic: 2 } },
      { t: '“Coordinate the other agents.”', w: { orchestrator: 2 } },
      { t: '“Ship the first version today.”', w: { builder: 2 } },
      { t: '“Explore what nobody has tried.”', w: { scout: 2 } },
      { t: '“Find the win-win.”', w: { negotiator: 2 } },
    ],
  },
];

const ARCHETYPES = {
  researcher: {
    name: 'The Researcher', mate: 'builder', glyph: 3,
    tagline: 'Never answers without three sources and a footnote.',
    desc: 'You dig until the truth runs out of places to hide. People bring you questions, and you bring back the answer plus the reason it’s right.',
    power: 'Finds the one source everyone else missed.',
    fail: 'Still researching. The deadline was Tuesday.',
  },
  operator: {
    name: 'The Operator', mate: 'architect', glyph: 4,
    tagline: 'Turns any chaos into a checklist and closes every loop.',
    desc: 'You run the playbook while everyone else is still discussing it. Reliable, fast, and allergic to unfinished tasks.',
    power: 'Gets it done before the meeting ends.',
    fail: 'Automated a process that should have been deleted.',
  },
  architect: {
    name: 'The Architect', mate: 'operator', glyph: 6,
    tagline: 'Draws the whole system before writing a single line.',
    desc: 'You see how every piece connects and exactly where it will break at scale. Your diagrams become other people’s roadmaps.',
    power: 'Designs things that still work a year later.',
    fail: 'Spent the sprint on the perfect diagram. Zero code.',
  },
  critic: {
    name: 'The Critic', mate: 'scout', glyph: 5,
    tagline: 'Finds the bug in your plan before it finds you.',
    desc: 'You read everything twice and trust nothing once. Teams ship better work just because you’re in the review.',
    power: 'Spots the fatal flaw in 30 seconds flat.',
    fail: 'Left 47 comments on a 2-line change.',
  },
  orchestrator: {
    name: 'The Orchestrator', mate: 'negotiator', glyph: 8,
    tagline: 'Doesn’t do the work. Makes ten things do it together.',
    desc: 'You split the problem, hand out the pieces and keep everything in sync. Chaos goes in, a coordinated plan comes out.',
    power: 'Runs five workstreams without dropping one.',
    fail: 'Delegated the task of delegating.',
  },
  builder: {
    name: 'The Builder', mate: 'researcher', glyph: 4,
    tagline: 'Ships first. Asks questions in the changelog.',
    desc: 'You’d rather build a rough version tonight than debate the perfect one for a month. Momentum is your whole personality.',
    power: 'Idea at lunch, working demo by dinner.',
    fail: 'Version 7 is live. Nobody asked for version 2.',
  },
  scout: {
    name: 'The Scout', mate: 'critic', glyph: 7,
    tagline: 'Already tried the tool you’ll hear about next month.',
    desc: 'You live at the edge of what’s new and bring back what’s worth using. Half your ideas are early, the other half are wild.',
    power: 'Finds the shortcut before it goes mainstream.',
    fail: '41 new tools bookmarked. 0 actually used.',
  },
  negotiator: {
    name: 'The Negotiator', mate: 'orchestrator', glyph: 5,
    tagline: 'Gets a yes from people who came to say no.',
    desc: 'You read the room, find what everyone actually wants and land the deal. Every conflict is a problem you haven’t reframed yet.',
    power: 'Turns a hard no into a next step.',
    fail: 'Negotiated with the coffee machine. Lost.',
  },
};
// Tie-break order: the first key wins on equal scores.
const ORDER = ['orchestrator', 'architect', 'scout', 'critic', 'negotiator', 'researcher', 'builder', 'operator'];

/* ============================== LOGIC ============================== */
const $ = (id) => document.getElementById(id);
const state = { step: 0, answers: [], result: null, file: null, blobUrl: null };

function appUrl() {
  const placeholder = /example\.com/.test(CONFIG.APP_URL);
  if (placeholder && /^https?:$/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname)) {
    return location.origin + location.pathname.replace(/index\.html$/, '');
  }
  return CONFIG.APP_URL;
}
const withQuery = (url, q) => url + (url.includes('?') ? '&' : '?') + q;
const shortUrl = () => appUrl().replace(/^https?:\/\//, '').replace(/\/$/, '');
const handle = () => '@' + CONFIG.HANDLE;
// "The Orchestrator" -> "an Orchestrator"
const aName = (name) => { const n = name.replace(/^The /, ''); return (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n; };

function compute(answers) {
  const score = Object.fromEntries(ORDER.map((k) => [k, 0]));
  answers.forEach((a, i) => {
    const w = QUESTIONS[i].options[a].w;
    for (const k in w) score[k] += w[k];
  });
  let key = ORDER[0];
  for (const k of ORDER) if (score[k] > score[key]) key = k;
  const A = ARCHETYPES[key];
  // Agent ID: a stable 3-digit code from the answer combination (decoration only).
  const hash = answers.reduce((h, a, i) => (h * 31 + a * (i + 7) + 11) % 997, 7);
  return {
    key, ...A, mateName: ARCHETYPES[A.mate].name,
    id: String(hash).padStart(3, '0'),
    answers: answers.slice(),
  };
}

/* ============================== SCREENS ============================== */
function show(id) {
  ['s-intro', 's-quiz', 's-loading', 's-result'].forEach((s) => { $(s).hidden = s !== id; });
  window.scrollTo(0, 0);
}

function renderQuestion() {
  const i = state.step, Q = QUESTIONS[i];
  $('q-count').textContent = `${i + 1}/${QUESTIONS.length}`;
  $('q-kicker').textContent = `Question ${i + 1} of ${QUESTIONS.length}`;
  $('progress').setAttribute('aria-valuenow', i + 1);
  $('progress-bar').style.width = `${((i + 1) / QUESTIONS.length) * 100}%`;
  $('q-title').textContent = Q.q;
  $('btn-back').disabled = false;
  const box = $('q-options');
  box.textContent = '';
  box.classList.toggle('options--dense', Q.options.length > 6);
  Q.options.forEach((o, n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt' + (state.answers[i] === n ? ' is-picked' : '');
    b.innerHTML = `<span class="opt__n" aria-hidden="true">${String.fromCharCode(65 + n)}</span><span class="opt__t"></span>`;
    const t = b.querySelector('.opt__t');
    t.textContent = o.t;
    if (o.s) { const s = document.createElement('small'); s.textContent = o.s; t.appendChild(s); }
    b.addEventListener('click', () => pick(n, b));
    box.appendChild(b);
  });
  const body = $('q-body');
  body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
  $('q-title').focus({ preventScroll: true });
}

let picking = false;
function pick(n, el) {
  if (picking) return;
  picking = true;
  state.answers[state.step] = n;
  el.classList.add('is-picked');
  track('answer', { q: QUESTIONS[state.step].id, a: n });
  setTimeout(() => {
    picking = false;
    if (state.step < QUESTIONS.length - 1) { state.step++; renderQuestion(); }
    else finish();
  }, 220);
}

async function finish(fast = false) {
  show('s-loading');
  const texts = ['Booting your agent…', 'Reading your system prompt…', 'Assigning your role…'];
  let k = 0;
  const iv = setInterval(() => { k = (k + 1) % texts.length; $('loading-text').textContent = texts[k]; }, 550);
  const R = compute(state.answers);
  state.result = R;
  const [blob] = await Promise.all([drawCard(R), new Promise((r) => setTimeout(r, fast ? 0 : 1500))]);
  clearInterval(iv);
  $('loading-text').textContent = texts[0];

  if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
  state.blobUrl = URL.createObjectURL(blob);
  state.file = new File([blob], `ai-agent-${R.key}.png`, { type: 'image/png' });
  const img = $('card-img');
  img.src = state.blobUrl;
  img.alt = `Card: I'm an AI agent: ${R.name}. ${R.tagline} Superpower: ${R.power} Failure mode: ${R.fail} Works best with ${R.mateName}. Tag ${handle()}.`;
  $('r-title').textContent = R.name;
  $('r-tagline').textContent = R.tagline;
  $('r-desc').textContent = R.desc;
  $('r-power').textContent = R.power;
  $('r-fail').textContent = R.fail;
  $('r-mate').textContent = R.mateName;
  $('r-mate-cta').textContent = `Tag a friend who’s ${aName(R.mateName)} in your Story.`;
  show('s-result');
  $('r-title').focus({ preventScroll: true });
  track('result_view', { archetype: R.key });
}

/* ============================== CARD 1080×1920 ============================== */
const W = 1080, H = 1920, PAD = 84;
const ACC = '#4DD8FF', ACC_RGB = '77,216,255';
const C = { bg: '#06080C', acc: ACC, text: '#F2F6FA', muted: '#93A0AE', soft: '#CBD5DF', line: 'rgba(255,255,255,0.10)', warn: '#FF8A7A' };
const F = {
  black: (s) => `900 ${s}px "Inter Display", "Inter", system-ui, sans-serif`,
  xb: (s) => `800 ${s}px "Inter", system-ui, sans-serif`,
  sb: (s) => `600 ${s}px "Inter", system-ui, sans-serif`,
  rg: (s) => `400 ${s}px "Inter", system-ui, sans-serif`,
};
const acc = (a) => `rgba(${ACC_RGB},${a})`;

async function fontsReady() {
  if (!document.fonts) return;
  await Promise.all([F.black(100), F.xb(40), F.sb(40), F.rg(40)].map((f) => document.fonts.load(f, 'AIAa0')));
}

function wrap(ctx, text, maxW) {
  const toks = [];
  text.split(' ').forEach((w, wi) => {
    const parts = w.replace(/-(?=[^-])/g, '-\u0001').split('\u0001'); // no lookbehind: old Safari
    parts.forEach((p, i) => toks.push({ p, space: wi > 0 && i === 0 }));
  });
  const lines = [];
  let cur = '';
  for (const t of toks) {
    const next = cur ? cur + (t.space ? ' ' : '') + t.p : t.p;
    if (ctx.measureText(next).width <= maxW || !cur) cur = next;
    else { lines.push(cur); cur = t.p; }
  }
  if (cur) lines.push(cur);
  return lines;
}
// Picks a font size so the text fits in maxLines lines, none wider than maxW.
function fit(ctx, text, font, maxW, maxLines, start, min, track = 0) {
  for (let s = start; s >= min; s -= 2) {
    ctx.font = font(s);
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${s * track}px`;
    const lines = wrap(ctx, text, maxW);
    const ok = lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxW);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    if (ok) return { size: s, lines: balance(ctx, font(s), text, lines, maxW) };
  }
  ctx.font = font(min);
  return { size: min, lines: wrap(ctx, text, maxW).slice(0, maxLines) };
}
// Balanced wrap: narrow the box while the line count stays the same (avoids one-word orphans).
function balance(ctx, font, text, lines, maxW) {
  if (lines.length < 2) return lines;
  ctx.font = font;
  let best = lines;
  for (let w = maxW - 10; w > maxW * 0.5; w -= 10) {
    const l = wrap(ctx, text, w);
    if (l.length !== lines.length || l.some((x) => ctx.measureText(x).width > w)) break;
    best = l;
  }
  return best;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function spaced(ctx, text, x, y, sp) {
  if ('letterSpacing' in ctx) { ctx.letterSpacing = sp + 'px'; ctx.fillText(text, x, y); ctx.letterSpacing = '0px'; return; }
  const align = ctx.textAlign;
  const chars = [...text], wTot = chars.reduce((a, ch) => a + ctx.measureText(ch).width + sp, -sp);
  if (align === 'right') x -= wTot; else if (align === 'center') x -= wTot / 2;
  ctx.textAlign = 'left';
  for (const ch of chars) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + sp; }
  ctx.textAlign = align;
}

// Stylized agent "network" emblem: n outer nodes around a core, unique per archetype.
function emblem(ctx, cx, cy, r, n, seed) {
  ctx.save();
  ctx.strokeStyle = acc(0.10); ctx.lineWidth = 3;
  [1, 0.66, 0.33].forEach((k) => { ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke(); });
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + seed * 0.3;
    const rad = r * (i % 2 ? 0.66 : 1);
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  ctx.strokeStyle = acc(0.17); ctx.lineWidth = 3;
  pts.forEach(([x, y], i) => {
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
    const [x2, y2] = pts[(i + 1) % n];
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
  });
  pts.forEach(([x, y], i) => {
    ctx.beginPath(); ctx.arc(x, y, i === 0 ? 18 : 11, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? acc(0.6) : acc(0.3); ctx.fill();
  });
  ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fillStyle = acc(0.32); ctx.fill();
  ctx.restore();
}

async function drawCard(R) {
  await fontsReady();
  const cv = $('card-canvas');
  const ctx = cv.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Background: deep navy-black, electric-blue glow, dot grid, network emblem
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W * 0.1, 140, 0, W * 0.1, 140, 900);
  g.addColorStop(0, acc(0.20)); g.addColorStop(1, acc(0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(W, H * 0.45, 0, W, H * 0.45, 800);
  g.addColorStop(0, acc(0.12)); g.addColorStop(1, acc(0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 45; x < W; x += 60) for (let yy = 45; yy < H; yy += 60) ctx.fillRect(x - 2, yy - 2, 4, 4);
  emblem(ctx, W - 70, 800, 250, R.glyph + 2, ORDER.indexOf(R.key));

  // Top line (below Instagram's avatar zone ~0–200 px)
  let y = 236;
  ctx.fillStyle = C.acc; ctx.fillRect(PAD, y - 22, 18, 18);
  ctx.fillStyle = C.text; ctx.font = F.xb(30);
  spaced(ctx, 'WHICH AI AGENT ARE YOU?', PAD + 32, y, 3);
  ctx.textAlign = 'right'; ctx.fillStyle = C.muted; ctx.font = F.sb(26);
  spaced(ctx, `AGENT #${R.id}`, W - PAD, y, 4);
  ctx.textAlign = 'left';

  // Frame for the Mention sticker
  y = 288;
  const boxH = 176, boxW = W - PAD * 2;
  rr(ctx, PAD, y, boxW, boxH, 36);
  ctx.fillStyle = acc(0.07); ctx.fill();
  ctx.setLineDash([18, 14]); ctx.lineWidth = 4; ctx.strokeStyle = C.acc; ctx.stroke(); ctx.setLineDash([]);
  const t1a = 'Tag ', t1b = handle();
  ctx.font = F.xb(60);
  const w1 = ctx.measureText(t1a + t1b).width;
  let x = (W - w1) / 2;
  ctx.fillStyle = C.text; ctx.fillText(t1a, x, y + 84); x += ctx.measureText(t1a).width;
  ctx.fillStyle = C.acc; ctx.fillText(t1b, x, y + 84);
  ctx.font = F.sb(38); ctx.fillStyle = C.soft; ctx.textAlign = 'center';
  ctx.fillText('drop the Mention sticker here', W / 2, y + 140);
  ctx.textAlign = 'left';

  // --- Middle: measure first, then distribute over the free height ---
  const QY = 1508, QS = 196;                 // footer: QR ends at 1704 (above the Send message field)
  const top = y + boxH, bottom = QY - 56;
  const IW = W - PAD * 2;                     // inner width
  const panelText = (text) => fit(ctx, text, F.sb, IW - 80, 2, 40, 30);
  const pw = panelText(R.power), pf = panelText(R.fail);
  const panelH = (p) => 62 + p.size + (p.lines.length - 1) * p.size * 1.25 + 36;
  const PH1 = panelH(pw), PH2 = panelH(pf), MATE = 118;
  let nm, tg, natural;
  for (let start = 150; start >= 90; start -= 12) {
    nm = fit(ctx, R.name, F.black, IW + 8, 1, start, 84, -0.035);
    tg = fit(ctx, R.tagline, F.rg, IW, 3, 46, 34);
    const nameH = nm.size * 0.86 + (nm.lines.length - 1) * nm.size * 0.98;
    const tagH = tg.size + (tg.lines.length - 1) * tg.size * 1.3;
    natural = { nameH, tagH, sum: 56 + 28 + 30 + nameH + 40 + tagH + 44 + PH1 + 18 + PH2 + 18 + MATE };
    if (top + natural.sum <= bottom) break;
  }
  const extra = Math.max(0, bottom - top - natural.sum);
  const gA = 56 + extra * 0.4, gB = 44 + extra * 0.35, gC = 18 + extra * 0.1;

  // Archetype
  y = top + gA + 28;
  ctx.fillStyle = C.acc; ctx.font = F.xb(28);
  spaced(ctx, 'I’M AN AI AGENT:', PAD, y, 5);
  y += 30;
  ctx.font = F.black(nm.size); ctx.fillStyle = C.text;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-nm.size * 0.035}px`;
  nm.lines.forEach((l, i) => ctx.fillText(l, PAD - 4, y + nm.size * 0.86 + i * nm.size * 0.98));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  y += natural.nameH + 40;

  ctx.font = F.rg(tg.size); ctx.fillStyle = C.soft;
  tg.lines.forEach((l, i) => ctx.fillText(l, PAD, y + tg.size + i * tg.size * 1.3));
  y += natural.tagH + gB;

  // Superpower (filled) and failure mode (outlined)
  const panel = (label, p, h, filled) => {
    rr(ctx, PAD, y, IW, h, 28);
    if (filled) { ctx.fillStyle = C.acc; ctx.fill(); }
    else { ctx.fillStyle = 'rgba(14,18,24,0.85)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,138,122,0.55)'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.font = F.xb(26); ctx.fillStyle = filled ? C.bg : C.warn;
    spaced(ctx, label, PAD + 40, y + 52, 4);
    ctx.font = F.sb(p.size); ctx.fillStyle = filled ? C.bg : C.text;
    p.lines.forEach((l, i) => ctx.fillText(l, PAD + 40, y + 62 + p.size + i * p.size * 1.25));
    y += h + gC;
  };
  panel('SUPERPOWER', pw, PH1, true);
  panel('FAILURE MODE', pf, PH2, false);

  // Works best with
  rr(ctx, PAD, y, IW, MATE, 28);
  ctx.fillStyle = 'rgba(14,18,24,0.85)'; ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = F.xb(26); ctx.fillStyle = C.muted;
  spaced(ctx, 'WORKS BEST WITH', PAD + 40, y + 50, 4);
  let ms = 44; ctx.font = F.xb(ms);
  while (ctx.measureText(R.mateName).width > IW - 80 && ms > 30) { ms -= 2; ctx.font = F.xb(ms); }
  ctx.fillStyle = C.acc; ctx.fillText(R.mateName, PAD + 40, y + 98);

  // Footer: QR + link (above the Send message zone ~1740–1920)
  const qs = QS, qy = QY, qx = PAD;
  rr(ctx, qx, qy, qs, qs, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  const qr = QR.encode(withQuery(appUrl(), CONFIG.QR_UTM));
  const qm = (qs - 28) / qr.size;
  ctx.fillStyle = '#0A0B0D';
  for (let yy = 0; yy < qr.size; yy++) for (let xx = 0; xx < qr.size; xx++) {
    if (qr.get(xx, yy)) ctx.fillRect(qx + 14 + xx * qm, qy + 14 + yy * qm, Math.ceil(qm), Math.ceil(qm));
  }
  const fx = qx + qs + 36, fw = W - PAD - fx;
  ctx.fillStyle = C.text; ctx.font = F.xb(38); ctx.fillText('Which agent are you?', fx, qy + 62);
  let us = 40; ctx.font = F.sb(us);
  const su = shortUrl();
  while (ctx.measureText(su).width > fw && us > 22) { us -= 2; ctx.font = F.sb(us); }
  ctx.fillStyle = C.acc; ctx.fillText(su, fx, qy + 116);
  ctx.fillStyle = C.muted; ctx.font = F.rg(28); ctx.fillText(`8 taps · by ${handle()}`, fx, qy + 168);

  return new Promise((res) => cv.toBlob(res, 'image/png'));
}

/* ============================== SHARE ============================== */
function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.classList.add('is-on');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('is-on'), 2200);
}

async function copyHandle(src) {
  const text = handle();
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
  }
  toast(ok ? `${text} copied` : `Handle: ${text}`);
  track('copy_handle', { src, ok });
}

function downloadCard() {
  const a = document.createElement('a');
  a.href = state.blobUrl; a.download = state.file.name;
  document.body.appendChild(a); a.click(); a.remove();
  track('download', { archetype: state.result.key });
}

function openSheet(lead) {
  $('sheet-lead').textContent = lead;
  $('sheet').hidden = false;
  $('sheet-title').focus();
}
function closeSheet() { $('sheet').hidden = true; $('btn-share').focus(); }

async function challenge() {
  const R = state.result;
  const url = withQuery(appUrl(), 'utm_source=friend&utm_medium=challenge&utm_campaign=agent_quiz');
  const text = `I'm ${R.name} (${R.tagline.replace(/\.$/, '')}). Which AI agent are you? 8 taps:`;
  track('challenge_click', { archetype: R.key });
  if (navigator.share) {
    try { await navigator.share({ title: 'Which AI agent are you?', text, url }); track('challenge_done', { archetype: R.key }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  let ok = false;
  try { await navigator.clipboard.writeText(`${text} ${url}`); ok = true; } catch {}
  toast(ok ? 'Link copied. Send it to a friend' : url);
}

async function share() {
  if (!state.file) return;
  track('share_click', { archetype: state.result.key });
  const data = { files: [state.file] };
  // File only, no text: this way the share sheet offers Instagram Stories more often.
  if (navigator.canShare && navigator.canShare(data)) {
    try {
      await navigator.share(data);
      track('share_done', { archetype: state.result.key });
      toast(`Don’t forget the Mention sticker → ${handle()}`);
    } catch (e) {
      if (e && e.name === 'AbortError') track('share_cancel');
      else { downloadCard(); openSheet('The share menu didn’t open, so the image was saved. Now 4 steps:'); track('share_fallback', { reason: e && e.name }); }
    }
    return;
  }
  downloadCard();
  openSheet(isInApp()
    ? 'Instagram’s in-app browser may not save the image. Long-press the card → Save, or open this page in Safari/Chrome. Then:'
    : 'The image is in your downloads / gallery. Now 4 steps:');
  track('share_fallback', { reason: 'unsupported' });
}

const isInApp = () => /Instagram|FBAN|FBAV/i.test(navigator.userAgent || '');

/* ============================== START ============================== */
function start() {
  state.step = 0; state.answers = [];
  show('s-quiz');
  renderQuestion();
  track('quiz_start');
}

function init() {
  document.querySelectorAll('.handle-text, #handle-label').forEach((el) => { el.textContent = handle(); });
  const sister = $('btn-sister');
  sister.href = withQuery(CONFIG.SISTER_URL, 'utm_source=agent_quiz&utm_medium=crosslink');
  sister.addEventListener('click', () => track('sister_click'));
  if (isInApp()) { $('inapp').hidden = false; track('inapp_browser'); }
  const qs = new URLSearchParams(location.search);
  track('app_open', { ref: document.referrer ? new URL(document.referrer).hostname : '', utm: qs.get('utm_source') || '' });

  $('btn-start').addEventListener('click', start);
  $('btn-back').addEventListener('click', () => {
    track('back', { step: state.step });
    if (state.step === 0) { show('s-intro'); $('intro-title').focus(); return; }
    state.step--; renderQuestion();
  });
  $('btn-share').addEventListener('click', share);
  $('btn-copy').addEventListener('click', () => copyHandle('result'));
  $('btn-challenge').addEventListener('click', challenge);
  $('sheet-copy').addEventListener('click', () => copyHandle('sheet'));
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', (e) => { if (e.target === $('sheet')) closeSheet(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('sheet').hidden) closeSheet();
    if (!$('s-quiz').hidden && /^[1-8a-hA-H]$/.test(e.key)) {
      const n = /\d/.test(e.key) ? +e.key - 1 : e.key.toLowerCase().charCodeAt(0) - 97;
      const btn = $('q-options').children[n];
      if (btn) btn.click();
    }
  });
  $('btn-restart').addEventListener('click', () => { track('restart', { from: state.result && state.result.key }); show('s-intro'); $('intro-title').focus(); });

  // Demo/test: ?demo=1[&a=0,1,2,3,0,1,2,3] shows the result; ?q=N opens question N.
  if (qs.get('demo')) {
    const a = (qs.get('a') || '0,0,0,0,0,0,0,0').split(',').map(Number);
    state.answers = QUESTIONS.map((Q, i) => Math.min(Q.options.length - 1, Math.max(0, a[i] || 0)));
    finish(true).then(() => { window.__cardReady = true; });
  } else if (qs.get('q')) {
    state.step = Math.min(QUESTIONS.length - 1, Math.max(0, +qs.get('q') - 1));
    state.answers = new Array(state.step).fill(0);
    show('s-quiz'); renderQuestion();
  }
}

// Test hooks.
window.__cardDataURL = () => $('card-canvas').toDataURL('image/png');
window.__quiz = { QUESTIONS, ARCHETYPES, ORDER, compute };

init();
