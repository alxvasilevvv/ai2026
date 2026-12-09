/* "Founder AI Horoscope 2027" — 3 taps to a Stories card. Templates only: no LLM, no backend. */
'use strict';

/* ============================== SETTINGS ============================== */
const CONFIG = {
  // App URL: goes into the QR code and the caption on the card.
  // If left as a placeholder (example.com), the page's own address is used.
  APP_URL: 'https://ai2026.unyly.org/2027/',
  HANDLE: 'alvasilev', // without "@"
  SISTER_URL: 'https://ai2026.unyly.org/', // "Also try: My AI 2026"
  SISTER2_URL: 'https://ai2026.unyly.org/agent/', // "Also try: Which AI agent are you?"
  QR_UTM: 'utm_source=ig_story&utm_medium=qr&utm_campaign=horoscope',
  DISCLAIMER: 'For fun. Not financial advice.',
  DEBUG: /[?&]debug=1/.test(location.search),
};

/* ============================== ANALYTICS ============================== */
/**
 * Analytics stub (no-op). Events: app_open, inapp_browser, quiz_start, answer, back, result_view,
 * share_click, share_done, share_cancel, share_fallback, download, copy_handle, copy_prompt,
 * challenge_click, challenge_done, restart, sister_click.
 * Wire it the same way as products/ai-wrapped. Never send personal data: only option indexes,
 * the result key (sign-stage-tool) and utm/ref. The birth month is an option index, never a date.
 */
function track(event, props = {}) {
  if (CONFIG.DEBUG) console.debug('[track]', event, props);
}

/* ============================== CONTENT ============================== */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Simplified zodiac by birth month: the sign that covers most days of that month.
// stars: stylized constellation points in a 0..1 box (decorative, not an astronomical chart).
const SIGNS = [
  { key: 'capricorn', name: 'Capricorn', el: 'earth', trait: 'Climbs slowly. Never slides back.', mate: 'cancer',
    stars: [[0.05, 0.35], [0.3, 0.2], [0.55, 0.3], [0.9, 0.15], [0.8, 0.6], [0.45, 0.85], [0.2, 0.6]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },
  { key: 'aquarius', name: 'Aquarius', el: 'air', trait: 'Builds the future, then explains it.', mate: 'leo',
    stars: [[0.05, 0.4], [0.25, 0.25], [0.45, 0.4], [0.65, 0.22], [0.9, 0.35], [0.6, 0.7], [0.35, 0.85]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]] },
  { key: 'pisces', name: 'Pisces', el: 'water', trait: 'Feels the market before it moves.', mate: 'virgo',
    stars: [[0.1, 0.15], [0.2, 0.45], [0.35, 0.75], [0.6, 0.85], [0.85, 0.7], [0.95, 0.45], [0.75, 0.4]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 4]] },
  { key: 'aries', name: 'Aries', el: 'fire', trait: 'Ships first. Reads the docs later.', mate: 'libra',
    stars: [[0.05, 0.6], [0.4, 0.35], [0.7, 0.3], [0.92, 0.45]], links: [[0, 1], [1, 2], [2, 3]] },
  { key: 'taurus', name: 'Taurus', el: 'earth', trait: 'Builds slow, builds to last.', mate: 'scorpio',
    stars: [[0.05, 0.1], [0.35, 0.4], [0.55, 0.5], [0.9, 0.2], [0.45, 0.75], [0.15, 0.9]], links: [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5]] },
  { key: 'gemini', name: 'Gemini', el: 'air', trait: 'Two ideas before breakfast. Both good.', mate: 'sagittarius',
    stars: [[0.2, 0.05], [0.25, 0.45], [0.3, 0.9], [0.7, 0.1], [0.72, 0.5], [0.78, 0.92]], links: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4]] },
  { key: 'cancer', name: 'Cancer', el: 'water', trait: 'Turns early users into family.', mate: 'capricorn',
    stars: [[0.5, 0.45], [0.2, 0.15], [0.85, 0.2], [0.45, 0.9], [0.15, 0.75]], links: [[0, 1], [0, 2], [0, 3], [3, 4]] },
  { key: 'leo', name: 'Leo', el: 'fire', trait: 'Demo day is basically a birthday.', mate: 'aquarius',
    stars: [[0.1, 0.75], [0.35, 0.6], [0.4, 0.3], [0.6, 0.15], [0.85, 0.25], [0.8, 0.55], [0.6, 0.75]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]] },
  { key: 'virgo', name: 'Virgo', el: 'earth', trait: 'Fixes the bug nobody reported yet.', mate: 'pisces',
    stars: [[0.05, 0.2], [0.3, 0.3], [0.5, 0.2], [0.55, 0.55], [0.8, 0.5], [0.95, 0.8], [0.35, 0.85]], links: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [3, 6]] },
  { key: 'libra', name: 'Libra', el: 'air', trait: 'Weighs every option. Picks the right one.', mate: 'aries',
    stars: [[0.5, 0.05], [0.15, 0.4], [0.85, 0.4], [0.25, 0.85], [0.75, 0.85]], links: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4]] },
  { key: 'scorpio', name: 'Scorpio', el: 'water', trait: 'Finds the real problem in one question.', mate: 'taurus',
    stars: [[0.05, 0.15], [0.2, 0.3], [0.35, 0.45], [0.5, 0.65], [0.65, 0.85], [0.85, 0.8], [0.95, 0.6]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
  { key: 'sagittarius', name: 'Sagittarius', el: 'fire', trait: 'Aims far. Usually lands further.', mate: 'gemini',
    stars: [[0.1, 0.85], [0.35, 0.6], [0.55, 0.45], [0.85, 0.15], [0.45, 0.2], [0.7, 0.7]], links: [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5]] },
];
const SIGN_BY_KEY = Object.fromEntries(SIGNS.map((s) => [s.key, s]));

// Why that sign is your best co-founder (keyed by YOUR sign).
const MATE_WHY = {
  aries: 'finishes what you start', taurus: 'brings the fire you keep for weekends', gemini: 'says yes to your wildest idea',
  cancer: 'builds the walls while you build the vibe', leo: 'invents the thing you’ll pitch', virgo: 'dreams big where you debug',
  libra: 'decides while you weigh', scorpio: 'keeps you from burning it all down', sagittarius: 'writes down what you promised',
  capricorn: 'remembers users have feelings', aquarius: 'sells the idea you invented', pisces: 'turns your vision into a checklist',
};

const STAGES = [
  { key: 'idea', t: 'Idea', s: 'notes app full of startups', short: 'Idea stage' },
  { key: 'mvp', t: 'Building MVP', s: 'localhost is my home', short: 'Building MVP' },
  { key: 'revenue', t: 'Early revenue', s: 'first real customers', short: 'Early revenue' },
  { key: 'scaling', t: 'Scaling', s: 'hiring, systems, chaos', short: 'Scaling' },
  { key: 'escapee', t: 'Corporate escapee', s: 'one foot out the door', short: 'Corporate escapee' },
];

const TOOLS = [
  { key: 'chatgpt', t: 'ChatGPT', totem: 'The Owl', totemLine: 'Asks one more question at 1 a.m.' },
  { key: 'claude', t: 'Claude', totem: 'The Fox', totemLine: 'Reads the fine print, writes the long answer.' },
  { key: 'gemini', t: 'Gemini', totem: 'The Comet', totemLine: 'Everything connected, at full speed.' },
  { key: 'cursor', t: 'Cursor / IDE', totem: 'The Raccoon', totemLine: 'Ships from the dark at 2 a.m.' },
  { key: 'visual', t: 'Midjourney / visual', totem: 'The Peacock', totemLine: 'Makes it beautiful first.' },
  { key: 'tabs', t: 'Many tabs', s: 'all of them, at once', totem: 'The Octopus', totemLine: 'Eight arms, forty tabs, one deadline.' },
];

// Q1: stage × element.
const Q1 = {
  idea: {
    fire: 'You’ll pitch it to a stranger in a queue. They’ll get it faster than your friends.',
    earth: 'You’ll finally write the one-page plan you’ve been “about to write” since 2025.',
    air: 'Ten new ideas show up. You’ll pick one and actually stay with it.',
    water: 'You’ll talk to 15 real users and quietly drop your favourite feature.',
  },
  mvp: {
    fire: 'You’ll ship a demo that is 60% duct tape and 100% working.',
    earth: 'You’ll cut the feature list in half. The product gets better.',
    air: 'A user finds a use case you never planned. Lean into it.',
    water: 'You’ll rewrite the onboarding three times. The third one sticks.',
  },
  revenue: {
    fire: 'You’ll finally rewrite the pricing page you’ve been avoiding.',
    earth: 'One boring spreadsheet will explain every churn email.',
    air: 'A customer quote becomes your new homepage headline.',
    water: 'You’ll say no to a client who doesn’t fit. You’ll sleep better.',
  },
  scaling: {
    fire: 'You’ll hire someone better than you at your own job.',
    earth: 'Your “temporary” script turns out to be the core system. Document it.',
    air: 'Three weekly meetings become one shared doc. Everyone notices.',
    water: 'You’ll stop answering every message yourself. Mostly.',
  },
  escapee: {
    fire: 'You’ll quit the 9 a.m. standup forever. In your heart, at least.',
    earth: 'Ten years of slide decks turn into one useful product idea.',
    air: 'Your headline changes. Your parents still don’t get it.',
    water: 'You’ll miss the free office coffee for exactly one week.',
  },
};
// Q2–Q3: tool (variant by month parity).
const Q2 = {
  chatgpt: ['Your custom GPT becomes your best intern. It still won’t make coffee.', 'A prompt you wrote at 1 a.m. becomes your team’s playbook.'],
  claude: ['You’ll paste in the whole codebase and finally understand your own product.', 'Claude drafts your spec. You’ll argue with it and lose twice.'],
  gemini: ['Your docs, mail and sheets start talking to each other. Chaos drops.', 'You’ll ask for a summary of a 2-hour call and skip the next one.'],
  cursor: ['You’ll build in an afternoon what used to take a sprint.', 'The AI writes the tests. You read them. Bugs stay scared.'],
  visual: ['Your landing page finally looks like the product in your head.', 'A mood board turns into a brand people screenshot.'],
  tabs: ['You’ll close 37 tabs and find the one tool you actually need.', 'Your stack gets smaller and your week gets calmer.'],
};
// Q4: sign.
const Q4 = {
  aries: 'You’ll start one thing fewer than usual and finish one thing more.',
  taurus: 'Your slow, steady product quietly outlasts three hype launches.',
  gemini: 'Your two side projects merge into one that makes sense.',
  cancer: 'Your first users start acting like a community. Feed them.',
  leo: 'Your demo video travels further than you planned.',
  virgo: 'Your changelog becomes the most-read page on your site.',
  libra: 'You’ll find a great collaborator by simply asking nicely.',
  scorpio: 'You’ll find the real reason users leave. It’s not what you thought.',
  sagittarius: 'You’ll ship from a different city and call it “research”.',
  capricorn: 'Your 2027 plan survives contact with reality. Mostly.',
  aquarius: 'Your weird idea from Q1 starts to look obvious to everyone else.',
  pisces: 'Something you built for yourself finds people who needed it too.',
};
// Lucky prompt: stage (variant by month parity). Short, real, copy-pasteable.
const PROMPTS = {
  idea: ['List 10 ways this idea fails. Rank them by how cheap they are to test.', 'Write 5 questions to ask users that won’t lead the witness.'],
  mvp: ['Cut this feature list down to what one user needs on day one.', 'Act as a first-time user. Where do you get stuck in this flow?'],
  revenue: ['Group these 20 support messages into 3 problems, most painful first.', 'Rewrite my homepage headline using only words my customers used.'],
  scaling: ['Turn the task I keep doing myself into a one-page handover doc.', 'Find the meeting in my calendar that should be a written update.'],
  escapee: ['List 5 problems my corporate skills could solve for small teams.', 'Plan my first 30 days after quitting. Max 3 goals.'],
};
// Avoid: tool (self-irony).
const AVOID = {
  chatgpt: 'Asking it to “make it pop” for the 14th time.',
  claude: 'Writing a 2,000-word prompt for a 2-line email.',
  gemini: 'Opening one more tab to “double-check”. Then another.',
  cursor: 'Refactoring at 3 a.m. because the AI suggested it once.',
  visual: 'Spending launch week on the perfect logo.',
  tabs: 'Pasting the same question into 6 tools and trusting none.',
};

const QUESTIONS = [
  { id: 'month', q: 'When were you born?', hint: 'Birth month only. Your sign is set by month (simplified).', grid: true,
    options: MONTHS.map((m) => ({ t: m })) },
  { id: 'stage', q: 'Where is your startup right now?', options: STAGES.map((s) => ({ t: s.t, s: s.s })) },
  { id: 'tool', q: 'Your main AI sidekick?', options: TOOLS.map((t) => ({ t: t.t, s: t.s })) },
];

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
const aName = (name) => (/^[AEIOU]/.test(name) ? 'an ' : 'a ') + name;

// Deterministic: same three answers → same forecast.
function compute(answers) {
  const [m, st, tl] = answers;
  const S = SIGNS[m], G = STAGES[st], T = TOOLS[tl];
  const v = m % 2;
  const mate = SIGN_BY_KEY[S.mate];
  return {
    key: `${S.key}-${G.key}-${T.key}`,
    sign: S, signIndex: m, stage: G, tool: T,
    name: S.name, tagline: S.trait,
    totem: T.totem, totemLine: T.totemLine,
    q1: Q1[G.key][S.el], q2: Q2[T.key][v], q3: Q4[S.key],
    prompt: PROMPTS[G.key][v], avoid: AVOID[T.key],
    mateName: mate.name, mateWhy: MATE_WHY[S.key],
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
  $('q-kicker').textContent = `Step ${i + 1} of ${QUESTIONS.length}`;
  $('progress').setAttribute('aria-valuenow', i + 1);
  $('progress-bar').style.width = `${((i + 1) / QUESTIONS.length) * 100}%`;
  $('q-title').textContent = Q.q;
  $('q-hint').hidden = !Q.hint;
  $('q-hint').textContent = Q.hint || '';
  $('btn-back').disabled = false;
  const box = $('q-options');
  box.textContent = '';
  box.classList.toggle('options--grid', !!Q.grid);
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
  const texts = ['Aligning the stars…', 'Reading your prompt history…', 'Consulting the AI totems…'];
  let k = 0;
  const iv = setInterval(() => { k = (k + 1) % texts.length; $('loading-text').textContent = texts[k]; }, 550);
  const R = compute(state.answers);
  state.result = R;
  const [blob] = await Promise.all([drawCard(R), new Promise((r) => setTimeout(r, fast ? 0 : 1500))]);
  clearInterval(iv);
  $('loading-text').textContent = texts[0];

  if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
  state.blobUrl = URL.createObjectURL(blob);
  state.file = new File([blob], `founder-horoscope-2027-${R.sign.key}.png`, { type: 'image/png' });
  const img = $('card-img');
  img.src = state.blobUrl;
  img.alt = `Card: My 2027 founder forecast. ${R.name}, ${R.stage.short}, AI totem ${R.totem}. Q1: ${R.q1} Q2–Q3: ${R.q2} Q4: ${R.q3} Lucky prompt: ${R.prompt} Avoid: ${R.avoid} Best co-founder sign: ${R.mateName}. ${CONFIG.DISCLAIMER} Tag ${handle()}.`;
  $('r-title').textContent = R.name;
  $('r-tagline').textContent = R.tagline;
  $('r-totem').textContent = R.totem;
  $('r-totem-line').textContent = `· ${R.tool.t} · ${R.totemLine}`;
  $('r-q1').textContent = R.q1;
  $('r-q2').textContent = R.q2;
  $('r-q3').textContent = R.q3;
  $('r-prompt').textContent = R.prompt;
  $('r-avoid').textContent = R.avoid;
  $('r-mate').textContent = R.mateName;
  $('r-mate-cta').textContent = `A ${R.mateName} ${R.mateWhy}. Tag a ${R.mateName} friend in your Story.`;
  show('s-result');
  $('r-title').focus({ preventScroll: true });
  track('result_view', { result: R.key });
}

/* ============================== CARD 1080×1920 ============================== */
const W = 1080, H = 1920, PAD = 84;
const ACC = '#B48CFF', ACC_RGB = '180,140,255';
const C = { bg: '#09070F', acc: ACC, text: '#F4F1FA', muted: '#A39CB3', soft: '#D6D0E2', line: 'rgba(255,255,255,0.11)', warn: '#FF9A86', gold: '#FFD27A', onAcc: '#1A0B33' };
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

// Seeded PRNG so the star field is identical for identical answers.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function star(ctx, x, y, r, color) {
  // four-point sparkle
  ctx.save(); ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - r * 2.4); ctx.quadraticCurveTo(x, y, x + r * 2.4, y); ctx.quadraticCurveTo(x, y, x, y + r * 2.4);
  ctx.quadraticCurveTo(x, y, x - r * 2.4, y); ctx.quadraticCurveTo(x, y, x, y - r * 2.4); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function starField(ctx, seed) {
  const r = rng(seed * 7919 + 17);
  for (let i = 0; i < 170; i++) {
    const x = r() * W, y = r() * H, s = r();
    ctx.fillStyle = s > 0.85 ? acc(0.55) : `rgba(255,255,255,${(0.12 + s * 0.3).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(x, y, 1 + s * 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Sparkles only in the margins that carry no text (top status bar zone and below the footer).
  for (let i = 0; i < 6; i++) star(ctx, r() * W, i % 2 ? 40 + r() * 140 : 1740 + r() * 150, 3 + r() * 3, 'rgba(255,255,255,0.35)');
}
function constellation(ctx, S, x, y, w, h) {
  const p = S.stars.map(([a, b]) => [x + a * w, y + b * h]);
  ctx.save();
  ctx.strokeStyle = acc(0.38); ctx.lineWidth = 3; ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
  S.links.forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(...p[i]); ctx.lineTo(...p[j]); ctx.stroke(); });
  ctx.setLineDash([]);
  p.forEach(([px, py], i) => {
    const g = ctx.createRadialGradient(px, py, 0, px, py, 40);
    g.addColorStop(0, acc(0.45)); g.addColorStop(1, acc(0));
    ctx.fillStyle = g; ctx.fillRect(px - 40, py - 40, 80, 80);
    star(ctx, px, py, i === 0 ? 7 : 5, i === 0 ? C.gold : '#FFFFFF');
  });
  ctx.restore();
}

async function drawCard(R) {
  await fontsReady();
  const cv = $('card-canvas');
  const ctx = cv.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  // Background: deep violet-black, warm violet glow, seeded star field, sign constellation
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W * 0.9, 520, 0, W * 0.9, 520, 900);
  g.addColorStop(0, acc(0.24)); g.addColorStop(1, acc(0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  g = ctx.createRadialGradient(0, H * 0.78, 0, 0, H * 0.78, 760);
  g.addColorStop(0, 'rgba(255,210,122,0.08)'); g.addColorStop(1, 'rgba(255,210,122,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  starField(ctx, R.answers[0] * 31 + R.answers[1] * 7 + R.answers[2] + 1);

  // Top line (below Instagram's avatar zone ~0–200 px)
  let y = 236;
  star(ctx, PAD + 9, y - 13, 5, C.acc);
  ctx.fillStyle = C.text; ctx.font = F.xb(30);
  spaced(ctx, 'FOUNDER AI HOROSCOPE', PAD + 34, y, 3);
  ctx.textAlign = 'right'; ctx.fillStyle = C.acc; ctx.font = F.xb(30);
  spaced(ctx, '2027', W - PAD, y, 4);
  ctx.textAlign = 'left';

  // Frame for the Mention sticker
  y = 288;
  const boxH = 176, boxW = W - PAD * 2;
  rr(ctx, PAD, y, boxW, boxH, 36);
  ctx.fillStyle = acc(0.08); ctx.fill();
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

  // --- Middle: measure at decreasing sizes until it fits, then distribute spare height ---
  const QY = 1508, QS = 196;                 // footer: QR ends at 1704 (above the Send message field)
  const top = y + boxH, bottom = QY - 52;
  const IW = W - PAD * 2;
  const LBL = 150;                            // forecast label column
  const COLG = 20, CW = (IW - COLG) / 2;      // two-column row
  const sub = `${R.stage.short} · AI totem: ${R.totem}`;
  let L;
  for (let lv = 0; lv <= 6; lv++) {
    const fs = 38 - lv * 2, ps = 36 - lv * 2, cs = 32 - lv * 2;
    const nm = fit(ctx, R.name, F.black, IW, 1, 156 - lv * 8, 84, -0.035);
    const sb = fit(ctx, sub, F.sb, IW, 1, 38 - lv, 26);
    const fq = [R.q1, R.q2, R.q3].map((t) => fit(ctx, t, F.sb, IW - LBL, 2, fs, 26));
    const pr = fit(ctx, R.prompt, F.sb, IW - 80, 3, ps, 26);
    const av = fit(ctx, R.avoid, F.sb, CW - 64, 3, cs, 24);
    const mw = fit(ctx, R.mateWhy, F.rg, CW - 64, 2, cs - 2, 22);
    const nameH = nm.size * 0.74;
    const rowH = (p) => p.size + (p.lines.length - 1) * p.size * 1.3;
    const fqH = fq.reduce((a, p) => a + rowH(p), 0) + 2 * 30;
    const prH = 66 + rowH(pr) + 38;
    const colH = 66 + Math.max(rowH(av), 44 + 18 + rowH(mw)) + 36;
    const sum = 28 + 26 + nameH + 30 + sb.size + 44 + fqH + 40 + prH + 18 + colH;
    L = { fs, nm, sb, fq, pr, av, mw, nameH, rowH, prH, colH, sum };
    if (top + 44 + sum <= bottom) break;
  }
  const extra = Math.max(0, bottom - top - 44 - L.sum);
  const gA = extra * 0.3, gB = 44 + extra * 0.25, gC = 40 + extra * 0.25, gD = 18 + extra * 0.2;

  // Constellation of the sign, top right, behind the headline
  constellation(ctx, R.sign, W - PAD - 330, top + 40, 320, 220);

  // Sign
  y = top + 44 + gA + 28;
  ctx.fillStyle = C.acc; ctx.font = F.xb(28);
  spaced(ctx, 'MY 2027 FOUNDER FORECAST', PAD, y, 5);
  y += 26 + L.nameH;
  ctx.font = F.black(L.nm.size); ctx.fillStyle = C.text;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-L.nm.size * 0.035}px`;
  ctx.fillText(L.nm.lines[0], PAD - 4, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  y += 30 + L.sb.size;
  ctx.font = F.sb(L.sb.size); ctx.fillStyle = C.soft;
  const stW = ctx.measureText(R.stage.short + ' · ').width;
  ctx.fillText(R.stage.short + ' · ', PAD, y);
  ctx.fillStyle = C.gold; ctx.fillText(`AI totem: ${R.totem}`, PAD + stW, y);
  y += gB;

  // Forecast by quarter
  ['Q1', 'Q2–Q3', 'Q4'].forEach((q, i) => {
    const p = L.fq[i];
    ctx.font = F.xb(30); ctx.fillStyle = C.acc;
    spaced(ctx, q, PAD, y + p.size - 2, 2);
    ctx.font = F.sb(p.size); ctx.fillStyle = C.text;
    p.lines.forEach((l, k) => ctx.fillText(l, PAD + LBL, y + p.size + k * p.size * 1.3));
    y += L.rowH(p);
    if (i < 2) { ctx.fillStyle = C.line; ctx.fillRect(PAD + LBL, y + 13, IW - LBL, 2); y += 30; }
  });
  y += gC;

  // Lucky prompt (filled)
  rr(ctx, PAD, y, IW, L.prH, 28); ctx.fillStyle = C.acc; ctx.fill();
  ctx.font = F.xb(26); ctx.fillStyle = C.onAcc;
  spaced(ctx, 'LUCKY PROMPT', PAD + 40, y + 50, 4);
  ctx.font = F.sb(L.pr.size);
  L.pr.lines.forEach((l, k) => ctx.fillText(l, PAD + 40, y + 66 + L.pr.size + k * L.pr.size * 1.3));
  y += L.prH + gD;

  // Avoid (outlined, warm) | Best co-founder sign
  const colBox = (cx, stroke) => {
    rr(ctx, cx, y, CW, L.colH, 28);
    ctx.fillStyle = 'rgba(20,15,30,0.88)'; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke();
  };
  colBox(PAD, 'rgba(255,154,134,0.55)');
  ctx.font = F.xb(24); ctx.fillStyle = C.warn;
  spaced(ctx, 'AVOID', PAD + 32, y + 48, 4);
  ctx.font = F.sb(L.av.size); ctx.fillStyle = C.text;
  L.av.lines.forEach((l, k) => ctx.fillText(l, PAD + 32, y + 66 + L.av.size + k * L.av.size * 1.3));

  const x2 = PAD + CW + COLG;
  colBox(x2, acc(0.45));
  ctx.font = F.xb(24); ctx.fillStyle = C.muted;
  spaced(ctx, 'BEST CO-FOUNDER', x2 + 32, y + 48, 4);
  let ms = 44; ctx.font = F.xb(ms);
  while (ctx.measureText(R.mateName).width > CW - 64 && ms > 28) { ms -= 2; ctx.font = F.xb(ms); }
  ctx.fillStyle = C.acc; ctx.fillText(R.mateName, x2 + 32, y + 66 + 40);
  ctx.font = F.rg(L.mw.size); ctx.fillStyle = C.soft;
  L.mw.lines.forEach((l, k) => ctx.fillText(l, x2 + 32, y + 66 + 44 + 18 + L.mw.size + k * L.mw.size * 1.3));

  // Footer: QR + link + disclaimer (above the Send message zone ~1740–1920)
  const qs = QS, qy = QY, qx = PAD;
  rr(ctx, qx, qy, qs, qs, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill();
  const qr = QR.encode(withQuery(appUrl(), CONFIG.QR_UTM));
  const qm = (qs - 28) / qr.size;
  ctx.fillStyle = '#0A0B0D';
  for (let yy = 0; yy < qr.size; yy++) for (let xx = 0; xx < qr.size; xx++) {
    if (qr.get(xx, yy)) ctx.fillRect(qx + 14 + xx * qm, qy + 14 + yy * qm, Math.ceil(qm), Math.ceil(qm));
  }
  const fx = qx + qs + 36, fw = W - PAD - fx;
  ctx.fillStyle = C.text; ctx.font = F.xb(38); ctx.fillText('Read your 2027 stars', fx, qy + 52);
  let us = 40; ctx.font = F.sb(us);
  const su = shortUrl();
  while (ctx.measureText(su).width > fw && us > 22) { us -= 2; ctx.font = F.sb(us); }
  ctx.fillStyle = C.acc; ctx.fillText(su, fx, qy + 104);
  ctx.fillStyle = C.muted; ctx.font = F.rg(28); ctx.fillText(`3 taps · by ${handle()}`, fx, qy + 148);
  ctx.fillStyle = C.soft; ctx.font = F.sb(26); ctx.fillText(CONFIG.DISCLAIMER, fx, qy + 190);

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
  track('download', { result: state.result.key });
}

function openSheet(lead) {
  $('sheet-lead').textContent = lead;
  $('sheet').hidden = false;
  $('sheet-title').focus();
}
function closeSheet() { $('sheet').hidden = true; $('btn-share').focus(); }

async function challenge() {
  const R = state.result;
  const url = withQuery(appUrl(), 'utm_source=friend&utm_medium=challenge&utm_campaign=horoscope');
  const text = `My 2027 founder forecast: ${R.name}, AI totem ${R.totem}. Best co-founder sign: ${R.mateName}. Read your 2027 stars in 3 taps:`;
  track('challenge_click', { result: R.key });
  if (navigator.share) {
    try { await navigator.share({ title: 'Founder AI Horoscope 2027', text, url }); track('challenge_done', { result: R.key }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  let ok = false;
  try { await navigator.clipboard.writeText(`${text} ${url}`); ok = true; } catch {}
  toast(ok ? 'Link copied. Send it to a friend' : url);
}

async function share() {
  if (!state.file) return;
  track('share_click', { result: state.result.key });
  const data = { files: [state.file] };
  // File only, no text: this way the share sheet offers Instagram Stories more often.
  if (navigator.canShare && navigator.canShare(data)) {
    try {
      await navigator.share(data);
      track('share_done', { result: state.result.key });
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

async function copyPrompt() {
  const text = state.result.prompt;
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {}
  toast(ok ? 'Prompt copied. Paste it into your AI' : 'Long-press the prompt to copy it');
  track('copy_prompt', { stage: state.result.stage.key, ok });
}

/* ============================== START ============================== */
function start() {
  state.step = 0; state.answers = [];
  show('s-quiz');
  renderQuestion();
  track('quiz_start');
}

function init() {
  document.querySelectorAll('.handle-text, #handle-label').forEach((el) => { el.textContent = handle(); });
  [['btn-sister', CONFIG.SISTER_URL, 'wrapped'], ['btn-sister2', CONFIG.SISTER2_URL, 'agent']].forEach(([id, url, to]) => {
    const a = $(id);
    a.href = withQuery(url, 'utm_source=horoscope&utm_medium=crosslink');
    a.addEventListener('click', () => track('sister_click', { to }));
  });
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
  $('btn-copy-prompt').addEventListener('click', copyPrompt);
  $('btn-challenge').addEventListener('click', challenge);
  $('sheet-copy').addEventListener('click', () => copyHandle('sheet'));
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet').addEventListener('click', (e) => { if (e.target === $('sheet')) closeSheet(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('sheet').hidden) closeSheet();
    // Letter shortcuts for the short lists (the 12-month grid is tap/Tab only).
    if (!$('s-quiz').hidden && !QUESTIONS[state.step].grid && /^[1-6a-fA-F]$/.test(e.key)) {
      const n = /\d/.test(e.key) ? +e.key - 1 : e.key.toLowerCase().charCodeAt(0) - 97;
      const btn = $('q-options').children[n];
      if (btn) btn.click();
    }
  });
  $('btn-restart').addEventListener('click', () => { track('restart', { from: state.result && state.result.key }); show('s-intro'); $('intro-title').focus(); });

  // Demo/test: ?demo=1[&a=month,stage,tool] (0-based indexes) shows the result; ?q=N opens step N.
  if (qs.get('demo')) {
    const a = (qs.get('a') || '0,0,0').split(',').map(Number);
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
window.__quiz = { QUESTIONS, SIGNS, STAGES, TOOLS, compute };

init();
