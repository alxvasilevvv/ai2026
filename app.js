/* "My AI 2026" — AI Wrapped for Stories. No build step, no backend. */
'use strict';

/* ============================== SETTINGS ============================== */
const CONFIG = {
  // App URL: goes into the QR code and the caption on the card.
  // If left as a placeholder, the page's own address is used.
  APP_URL: 'https://ai2026.unyly.org/',
  HANDLE: 'alvasilev', // without "@"
  YEAR: 2026,
  BONUS: 'new AI tools drop there',
  QR_UTM: 'utm_source=ig_story&utm_medium=qr&utm_campaign=ai2026',
  DEBUG: /[?&]debug=1/.test(location.search),
};

/* ============================== ANALYTICS ============================== */
/**
 * Analytics stub. Events: app_open, inapp_browser, quiz_start, answer, back, result_view,
 * share_click, share_done, share_cancel, share_fallback, copy_handle, restart.
 * To connect:
 *  • Plausible: add to index.html <script defer data-domain="…" src="https://plausible.io/js/script.tagged-events.js"></script>
 *    and here: window.plausible && window.plausible(event, { props });
 *  • Supabase: table events(event text, props jsonb, created_at timestamptz default now()) with RLS "insert only" and here:
 *    fetch(SUPABASE_URL + '/rest/v1/events', { method: 'POST', keepalive: true,
 *      headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
 *      body: JSON.stringify({ event, props }) });
 * Never send full answers or personal data, only option codes and the archetype.
 */
function track(event, props = {}) {
  if (CONFIG.DEBUG) console.debug('[track]', event, props);
}

/* ============================== CONTENT ============================== */
// Archetype keys: arch, samurai, agent, biz, content, vibe, research, lazy
const QUESTIONS = [
  {
    id: 'tool',
    q: 'Which AI did you use most in 2026?',
    options: [
      { t: 'ChatGPT', short: 'ChatGPT', w: { samurai: 2, content: 1, biz: 1 } },
      { t: 'Claude', short: 'Claude', w: { arch: 2, agent: 1, research: 1 } },
      { t: 'AI right in my code editor', s: 'Cursor, Claude Code, Copilot', short: 'AI in my IDE', w: { vibe: 3, arch: 1 } },
      { t: 'Image & video generators', s: 'Midjourney, Nano Banana, Veo', short: 'Generators', w: { content: 3 } },
      { t: 'Perplexity & AI search', short: 'Perplexity', w: { research: 3 } },
      { t: 'All of them, 12 tabs open', short: '12 tabs', w: { samurai: 2, agent: 1, lazy: 1 } },
    ],
  },
  {
    id: 'goal',
    q: 'What did you use it for most?',
    options: [
      { t: 'Code & products', w: { vibe: 2, arch: 2 } },
      { t: 'Content', s: 'copy, visuals, video', w: { content: 3 } },
      { t: 'Business & sales', w: { biz: 3 } },
      { t: 'Learning & research', w: { research: 3 } },
      { t: 'Automating busywork', w: { lazy: 2, agent: 2 } },
    ],
  },
  {
    id: 'hours',
    q: 'How many hours a week does AI save you?',
    options: [
      { t: 'Under 2', v: 1, w: { research: 1 } },
      { t: '2–5 hours', v: 3.5, w: { samurai: 1 } },
      { t: '5–10 hours', v: 7.5, w: { biz: 1, content: 1 } },
      { t: '10–20 hours', v: 15, w: { lazy: 2, arch: 1 } },
      { t: '20+ hours', s: 'basically a second job', v: 25, w: { lazy: 3, agent: 1 } },
    ],
  },
  {
    id: 'crazy',
    q: 'Craziest thing you did with AI?',
    options: [
      { t: 'Shipped a product in a weekend', w: { vibe: 2, biz: 2 } },
      { t: 'Left an agent running overnight', w: { agent: 3 } },
      { t: 'Argued with it at 3 a.m. and lost', w: { samurai: 2, research: 1 } },
      { t: 'Made a whole video with AI only', w: { content: 3 } },
      { t: 'Built a system where AI talks to AI', w: { arch: 3, agent: 1 } },
      { t: 'Let it make a call I was scared to make', w: { biz: 1, research: 1, samurai: 1 } },
    ],
  },
  {
    id: 'prompts',
    q: 'How many prompts do you write a day?',
    options: [
      { t: 'Under 10', s: 'but every one is sharp', v: 7, w: { lazy: 2 } },
      { t: '10–30', v: 20, w: { biz: 1, content: 1 } },
      { t: '30–100', v: 60, w: { arch: 1, vibe: 1 } },
      { t: '100+', v: 150, w: { samurai: 2, vibe: 1 } },
      { t: 'Lost count, I live in the chat', v: 250, w: { samurai: 3 } },
    ],
  },
  {
    id: 'plan',
    q: 'Your plan for 2027?',
    options: [
      { t: 'Launch my own AI product', short: 'launch my AI product', w: { biz: 2, arch: 1 } },
      { t: 'An army of agents doing the busywork', short: 'an army of agents', w: { agent: 3 } },
      { t: 'Go deep: ML, fine-tuning', short: 'go deeper into ML', w: { research: 2, arch: 1 } },
      { t: 'Make money with AI skills', short: 'monetize AI', w: { biz: 2, content: 1 } },
      { t: 'AI works, I don’t', short: 'AI works, I don’t', w: { lazy: 3 } },
    ],
  },
];

// rarity: base rarity in %, an estimate (replace with the real distribution after ~1000 runs).
const ARCHETYPES = {
  arch: {
    name: 'AI Architect', rarity: 6,
    tagline: 'You don’t write prompts. You design systems where prompts write themselves.',
    desc: 'You see a pipeline where others see a chat. Models are building blocks to you, and the best code is the code that runs without you.',
  },
  samurai: {
    name: 'Prompt Samurai', rarity: 14,
    tagline: 'One precise prompt instead of ten follow-ups. Your chat is a dojo.',
    desc: 'You know how to talk to a model so it nails it on the first try. Context, role, format: pure muscle memory.',
  },
  agent: {
    name: 'Agent Wrangler', rarity: 5,
    tagline: 'While you sleep, your agents work. And there are more of them every week.',
    desc: 'You don’t do tasks. You hand them to agents and review the output. Your top skill of 2026: delegating to machines.',
  },
  biz: {
    name: 'AI Entrepreneur', rarity: 9,
    tagline: 'AI isn’t a toy to you. It’s employee of the month, with no salary.',
    desc: 'You measure AI in hours and dollars. You test ideas in an evening and launch what used to take a whole team.',
  },
  content: {
    name: 'Content Alchemist', rarity: 13,
    tagline: 'One idea, ten formats. AI is your studio and your edit suite.',
    desc: 'You turn thoughts into posts, images and videos faster than others write a brief. Taste is your unfair advantage.',
  },
  vibe: {
    name: 'Vibe Coder', rarity: 10,
    tagline: 'You describe, AI writes, you deploy. A product in a weekend is just a regular Friday.',
    desc: 'Speed is everything. You hold the idea in your head, not the syntax, and you ship before others finish reading the docs.',
  },
  research: {
    name: 'AI Researcher', rarity: 11,
    tagline: 'You ask questions AI didn’t see coming, and you know where it gets things wrong.',
    desc: 'To you, AI is a sparring partner and a lab. You check sources and dig into how things work under the hood.',
  },
  lazy: {
    name: 'Lazy Genius', rarity: 8,
    tagline: 'Automated everything that happens twice. Work less, get more done.',
    desc: 'You hate busywork, and AI knows it. Your workday is shorter than everyone else’s, and you get more done.',
  },
};
const ORDER = ['arch', 'agent', 'biz', 'vibe', 'lazy', 'research', 'content', 'samurai'];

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
const shortUrl = () => appUrl().replace(/^https?:\/\//, '').replace(/\/$/, '');
const handle = () => '@' + CONFIG.HANDLE;

function compute(answers) {
  const score = Object.fromEntries(ORDER.map((k) => [k, 0]));
  answers.forEach((a, i) => {
    const w = QUESTIONS[i].options[a].w;
    for (const k in w) score[k] += w[k];
  });
  let key = ORDER[0];
  for (const k of ORDER) if (score[k] > score[key]) key = k;
  const A = ARCHETYPES[key];
  // AI twin: the runner-up archetype, the one you're closest to besides your own.
  let twin = ORDER.find((k) => k !== key);
  for (const k of ORDER) if (k !== key && score[k] > score[twin]) twin = k;

  const hours = QUESTIONS[2].options[answers[2]].v;
  const prompts = QUESTIONS[4].options[answers[4]].v;
  const yearHours = Math.round((hours * 48) / 5) * 5 || 5;
  const yearPrompts = Math.round((prompts * 300) / 100) * 100;

  // Rarity: archetype base × how extreme the answers are, plus a deterministic shift from the combination.
  let r = A.rarity;
  if (hours >= 25) r *= 0.75;
  if (prompts >= 150) r *= 0.8;
  if (score[key] >= 12) r *= 0.8;
  const hash = answers.reduce((h, a, i) => (h * 31 + a * (i + 7)) % 997, 7);
  r = r + ((hash % 5) - 2) * 0.4;
  const rarity = Math.max(1, Math.min(19, Math.round(r)));

  return {
    key, ...A, rarity, yearHours, yearPrompts,
    twin, twinName: ARCHETYPES[twin].name,
    workDays: Math.round(yearHours / 8),
    tool: QUESTIONS[0].options[answers[0]].short,
    plan: QUESTIONS[5].options[answers[5]].short,
    answers: answers.slice(),
  };
}

const fmt = (n) => n.toLocaleString('en-US');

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
  const texts = ['Crunching your 2026…', 'Checking your prompts…', 'Finding your archetype…'];
  let k = 0;
  const iv = setInterval(() => { k = (k + 1) % texts.length; $('loading-text').textContent = texts[k]; }, 550);
  const R = compute(state.answers);
  state.result = R;
  const [blob] = await Promise.all([drawCard(R), new Promise((r) => setTimeout(r, fast ? 0 : 1500))]);
  clearInterval(iv);
  $('loading-text').textContent = texts[0];

  if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
  state.blobUrl = URL.createObjectURL(blob);
  state.file = new File([blob], `my-ai-${CONFIG.YEAR}-${R.key}.png`, { type: 'image/png' });
  const img = $('card-img');
  img.src = state.blobUrl;
  img.alt = `Card: my AI archetype ${CONFIG.YEAR}: ${R.name}. Rarity ${R.rarity}%. ${fmt(R.yearHours)} hours saved, ${fmt(R.yearPrompts)} prompts this year. Tag ${handle()}.`;
  $('r-title').textContent = R.name;
  $('r-desc').textContent = R.desc;
  $('r-bonus-arch').textContent = `${R.name}`;
  $('r-twin').textContent = R.twinName;
  const bl = document.getElementById('btn-bonus'); if (bl) bl.href = `bonus.html#${R.key}`;
  show('s-result');
  $('r-title').focus({ preventScroll: true });
  track('result_view', { archetype: R.key, rarity: R.rarity });
}

/* ============================== CARD 1080×1920 ============================== */
const W = 1080, H = 1920, PAD = 84;
const C = { bg: '#07080A', lime: '#C6FF3D', text: '#F3F5F0', muted: '#9AA0A8', soft: '#CDD1D6', line: 'rgba(255,255,255,0.10)' };
const F = {
  black: (s) => `900 ${s}px "Inter Display", "Inter", system-ui, sans-serif`,
  xb: (s) => `800 ${s}px "Inter", system-ui, sans-serif`,
  sb: (s) => `600 ${s}px "Inter", system-ui, sans-serif`,
  rg: (s) => `400 ${s}px "Inter", system-ui, sans-serif`,
};

async function fontsReady() {
  if (!document.fonts) return;
  await Promise.all([F.black(100), F.xb(40), F.sb(40), F.rg(40)].map((f) => document.fonts.load(f, 'AIAa0')));
}

function wrap(ctx, text, maxW) {
  // Tokens: words; compound words may wrap after a hyphen.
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
    if (ok) return { size: s, lines };
  }
  ctx.font = font(min);
  return { size: min, lines: wrap(ctx, text, maxW).slice(0, maxLines) };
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

async function drawCard(R) {
  await fontsReady();
  const cv = $('card-canvas');
  const ctx = cv.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Background: near-black, lime glow, grid, giant "26"
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W * 0.9, 120, 0, W * 0.9, 120, 900);
  g.addColorStop(0, 'rgba(198,255,61,0.22)'); g.addColorStop(1, 'rgba(198,255,61,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(0, H * 0.78, 0, 0, H * 0.78, 760);
  g.addColorStop(0, 'rgba(198,255,61,0.08)'); g.addColorStop(1, 'rgba(198,255,61,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  ctx.save();
  const gm = ctx.createLinearGradient(0, 0, 0, H);
  gm.addColorStop(0, 'rgba(255,255,255,0.05)'); gm.addColorStop(0.55, 'rgba(255,255,255,0.015)'); gm.addColorStop(1, 'rgba(255,255,255,0.04)');
  ctx.strokeStyle = gm; ctx.lineWidth = 1.5;
  for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }
  ctx.restore();

  ctx.save();
  ctx.font = F.black(760);
  ctx.textAlign = 'right';
  ctx.strokeStyle = 'rgba(198,255,61,0.06)'; ctx.lineWidth = 3;
  ctx.strokeText(String(CONFIG.YEAR).slice(2), W + 40, 1430);
  ctx.restore();

  // Top line (below Instagram's avatar zone ~0–200 px)
  let y = 236;
  ctx.fillStyle = C.lime; ctx.beginPath(); ctx.arc(PAD + 9, y - 11, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.text; ctx.font = F.xb(32);
  spaced(ctx, `MY AI · ${CONFIG.YEAR}`, PAD + 32, y, 3);
  ctx.textAlign = 'right'; ctx.fillStyle = C.muted; ctx.font = F.sb(26);
  spaced(ctx, 'AI WRAPPED', W - PAD, y, 4);
  ctx.textAlign = 'left';

  // Frame for the Mention sticker
  y = 288;
  const boxH = 186, boxW = W - PAD * 2;
  rr(ctx, PAD, y, boxW, boxH, 36);
  ctx.fillStyle = 'rgba(198,255,61,0.07)'; ctx.fill();
  ctx.setLineDash([18, 14]); ctx.lineWidth = 4; ctx.strokeStyle = C.lime; ctx.stroke(); ctx.setLineDash([]);
  const t1a = 'Tag ', t1b = handle(), t1c = '';
  let s1 = 60;
  ctx.font = F.xb(s1);
  while (ctx.measureText(t1a + t1b + t1c).width > boxW - 80 && s1 > 36) { s1 -= 2; ctx.font = F.xb(s1); }
  const w1 = ctx.measureText(t1a + t1b + t1c).width;
  let x = (W - w1) / 2;
  const ly1 = y + 86;
  ctx.fillStyle = C.text; ctx.fillText(t1a, x, ly1); x += ctx.measureText(t1a).width;
  ctx.fillStyle = C.lime; ctx.fillText(t1b, x, ly1); x += ctx.measureText(t1b).width;
  ctx.fillStyle = C.text; ctx.fillText(t1c, x, ly1);
  ctx.font = F.sb(42); ctx.fillStyle = C.soft; ctx.textAlign = 'center';
  ctx.fillText(CONFIG.BONUS, W / 2, y + 146);
  ctx.textAlign = 'left';

  // --- Middle layout: measure first, then distribute over the free height ---
  const QY = 1508, QS = 196;                // footer: QR 196 px, ends at 1704 (above the Reply field)
  const top = y + boxH, bottom = QY - 64;   // free zone between the frame and the footer
  const RH = 128, TH = 214, PLAN = 40;
  let nm, tg, natural;
  for (let start = 168; start >= 96; start -= 12) {
    nm = fit(ctx, R.name, F.black, W - PAD * 2 + 8, 2, start, 84, -0.035);
    tg = fit(ctx, R.tagline, F.rg, W - PAD * 2, 3, 42, 34);
    const nameH = nm.size * 0.86 + (nm.lines.length - 1) * nm.size * 0.98;
    const tagH = tg.size + (tg.lines.length - 1) * tg.size * 1.32;
    natural = { nameH, tagH, sum: 70 + 28 + 30 + nameH + 44 + tagH + 48 + RH + 24 + TH + 30 + PLAN };
    if (top + natural.sum <= bottom) break;
  }
  const extra = Math.max(0, bottom - top - natural.sum);
  const gA = 70 + extra * 0.35, gB = 48 + extra * 0.3, gC = 30 + extra * 0.2;

  // Archetype
  y = top + gA + 28;
  ctx.fillStyle = C.lime; ctx.font = F.xb(28);
  spaced(ctx, `YOUR AI ARCHETYPE ${CONFIG.YEAR}`, PAD, y, 5);
  y += 30;
  ctx.font = F.black(nm.size); ctx.fillStyle = C.text;
  const nlh = nm.size * 0.98;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-nm.size * 0.035}px`;
  nm.lines.forEach((l, i) => ctx.fillText(l, PAD - 4, y + nm.size * 0.86 + i * nlh));
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  y += natural.nameH + 44;

  ctx.font = F.rg(tg.size); ctx.fillStyle = C.soft;
  tg.lines.forEach((l, i) => ctx.fillText(l, PAD, y + tg.size + i * tg.size * 1.32));
  y += natural.tagH + gB;

  // Rarity
  rr(ctx, PAD, y, W - PAD * 2, RH, 30); ctx.fillStyle = C.lime; ctx.fill();
  ctx.fillStyle = C.bg; ctx.font = F.xb(26);
  spaced(ctx, 'ARCHETYPE RARITY', PAD + 40, y + 54, 3);
  ctx.font = F.sb(30); ctx.fillText('the lower the %, the rarer you are', PAD + 40, y + 94);
  ctx.font = F.black(96); ctx.textAlign = 'right';
  ctx.fillText(`${R.rarity}%`, W - PAD - 36, y + 98);
  ctx.textAlign = 'left';
  y += RH + 24;

  // Year stats: three tiles
  const gap = 20, tw = (W - PAD * 2 - gap * 2) / 3;
  const stats = [
    { v: `${fmt(R.yearHours)}h`, l: ['hours', 'saved'] },
    { v: fmt(R.yearPrompts), l: ['prompts', 'this year'] },
    { v: R.tool, l: ['top AI', 'of the year'] },
  ];
  stats.forEach((st, i) => {
    const tx = PAD + i * (tw + gap);
    rr(ctx, tx, y, tw, TH, 26);
    ctx.fillStyle = 'rgba(14,16,19,0.82)'; ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
    let vs = 60; ctx.font = F.xb(vs);
    while (ctx.measureText(st.v).width > tw - 48 && vs > 30) { vs -= 2; ctx.font = F.xb(vs); }
    ctx.fillStyle = C.text; ctx.fillText(st.v, tx + 26, y + 96);
    ctx.font = F.sb(26); ctx.fillStyle = C.muted;
    st.l.forEach((l, k) => ctx.fillText(l, tx + 26, y + 148 + k * 34));
  });
  y += TH + gC;

  // Plan for next year
  ctx.font = F.sb(32);
  const planPre = `${CONFIG.YEAR + 1} →  `;
  ctx.fillStyle = C.lime; ctx.fillText(planPre, PAD, y + 32);
  const px = PAD + ctx.measureText(planPre).width;
  let ps = 32; ctx.font = F.sb(ps);
  while (ctx.measureText(R.plan).width > W - PAD - px && ps > 22) { ps -= 2; ctx.font = F.sb(ps); }
  ctx.fillStyle = C.text; ctx.fillText(R.plan, px, y + 32);

  // Footer: QR + link (above the Send message zone ~1740–1920)
  const qs = QS, qy = QY, qx = PAD;
  rr(ctx, qx, qy, qs, qs, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  const url = appUrl();
  const qr = QR.encode(url + (url.includes('?') ? '&' : '?') + CONFIG.QR_UTM);
  const qm = (qs - 28) / qr.size;
  ctx.fillStyle = '#0A0B0D';
  for (let yy = 0; yy < qr.size; yy++) for (let xx = 0; xx < qr.size; xx++) {
    if (qr.get(xx, yy)) ctx.fillRect(qx + 14 + xx * qm, qy + 14 + yy * qm, Math.ceil(qm), Math.ceil(qm));
  }
  const fx = qx + qs + 36, fw = W - PAD - fx;
  ctx.fillStyle = C.text; ctx.font = F.xb(38); ctx.fillText('Get your AI 2026:', fx, qy + 62);
  let us = 40; ctx.font = F.sb(us);
  const su = shortUrl();
  while (ctx.measureText(su).width > fw && us > 22) { us -= 2; ctx.font = F.sb(us); }
  ctx.fillStyle = C.lime; ctx.fillText(su, fx, qy + 116);
  ctx.fillStyle = C.muted; ctx.font = F.rg(28); ctx.fillText(`6 taps · by ${handle()}`, fx, qy + 168);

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
}

function openSheet(lead) {
  $('sheet-lead').textContent = lead;
  $('sheet').hidden = false;
  $('sheet-title').focus();
}
function closeSheet() { $('sheet').hidden = true; $('btn-share').focus(); }

async function challenge() {
  const R = state.result;
  const url = appUrl() + (appUrl().includes('?') ? '&' : '?') + 'utm_source=friend&utm_medium=challenge';
  const text = `I'm ${/^[AEIOU]/.test(R.name) ? 'an' : 'a'} ${R.name} (${R.rarity}% rarity). What's your AI 2026? 6 taps:`;
  track('challenge_click', { archetype: R.key });
  if (navigator.share) {
    try { await navigator.share({ title: 'My AI 2026', text, url }); track('challenge_done', { archetype: R.key }); return; }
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
  if (isInApp()) { $('inapp').hidden = false; track('inapp_browser'); }
  track('app_open', { ref: document.referrer ? new URL(document.referrer).hostname : '', utm: new URLSearchParams(location.search).get('utm_source') || '' });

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
    if (!$('s-quiz').hidden && /^[1-6a-fA-F]$/.test(e.key)) {
      const n = /\d/.test(e.key) ? +e.key - 1 : e.key.toLowerCase().charCodeAt(0) - 97;
      const btn = $('q-options').children[n];
      if (btn) btn.click();
    }
  });
  $('btn-restart').addEventListener('click', () => { track('restart', { from: state.result && state.result.key }); show('s-intro'); $('intro-title').focus(); });

  // Demo/test: ?demo=1[&a=1,0,3,5,2,1] shows the result; ?q=N opens question N.
  const p = new URLSearchParams(location.search);
  if (p.get('demo')) {
    const a = (p.get('a') || '1,0,4,4,2,1').split(',').map(Number);
    state.answers = QUESTIONS.map((Q, i) => Math.min(Q.options.length - 1, Math.max(0, a[i] || 0)));
    finish(true).then(() => { window.__cardReady = true; });
  } else if (p.get('q')) {
    state.step = Math.min(QUESTIONS.length - 1, Math.max(0, +p.get('q') - 1));
    state.answers = new Array(state.step).fill(0);
    show('s-quiz'); renderQuestion();
  }
}

// Test hook: data URL of the current card.
window.__cardDataURL = () => $('card-canvas').toDataURL('image/png');

init();
