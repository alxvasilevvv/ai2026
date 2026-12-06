/* «Мой ИИ-2026» — AI Wrapped для Stories. Без сборки, без бэкенда. */
'use strict';

/* ============================== НАСТРОЙКИ ============================== */
const CONFIG = {
  // Адрес приложения: попадает в QR-код и подпись на карточке.
  // Пока здесь заглушка, на реальном домене подставится адрес страницы автоматически.
  APP_URL: 'https://alxvasilevvv.github.io/ai2026/',
  HANDLE: 'alvasilev', // без «@»
  YEAR: 2026,
  BONUS: 'там новые ИИ-инструменты',
  QR_UTM: 'utm_source=ig_story&utm_medium=qr&utm_campaign=ai2026',
  DEBUG: /[?&]debug=1/.test(location.search),
};

/* ============================== АНАЛИТИКА ============================== */
/**
 * Заглушка аналитики. События: app_open, inapp_browser, quiz_start, answer, back, result_view,
 * share_click, share_done, share_cancel, share_fallback, copy_handle, restart.
 * Подключить:
 *  • Plausible: добавить в index.html <script defer data-domain="…" src="https://plausible.io/js/script.tagged-events.js"></script>
 *    и здесь: window.plausible && window.plausible(event, { props });
 *  • Supabase: таблица events(event text, props jsonb, created_at timestamptz default now()) с RLS «insert only» и здесь:
 *    fetch(SUPABASE_URL + '/rest/v1/events', { method: 'POST', keepalive: true,
 *      headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + ANON_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
 *      body: JSON.stringify({ event, props }) });
 * Не отправляй ответы целиком с персональными данными — только коды вариантов и архетип.
 */
function track(event, props = {}) {
  if (CONFIG.DEBUG) console.debug('[track]', event, props);
}

/* ============================== КОНТЕНТ ============================== */
// Ключи архетипов: arch, samurai, agent, biz, content, vibe, research, lazy
const QUESTIONS = [
  {
    id: 'tool',
    q: 'Какой ИИ был с тобой чаще всего в 2026?',
    options: [
      { t: 'ChatGPT', short: 'ChatGPT', w: { samurai: 2, content: 1, biz: 1 } },
      { t: 'Claude', short: 'Claude', w: { arch: 2, agent: 1, research: 1 } },
      { t: 'ИИ прямо в редакторе кода', s: 'Cursor, Claude Code, Copilot', short: 'ИИ в IDE', w: { vibe: 3, arch: 1 } },
      { t: 'Генераторы картинок и видео', s: 'Midjourney, Nano Banana, Veo', short: 'Генераторы', w: { content: 3 } },
      { t: 'Perplexity и ИИ-поиск', short: 'Perplexity', w: { research: 3 } },
      { t: 'Все сразу, 12 вкладок', short: '12 вкладок', w: { samurai: 2, agent: 1, lazy: 1 } },
    ],
  },
  {
    id: 'goal',
    q: 'Для чего ты чаще всего его звал?',
    options: [
      { t: 'Код и продукты', w: { vibe: 2, arch: 2 } },
      { t: 'Контент', s: 'тексты, визуал, видео', w: { content: 3 } },
      { t: 'Бизнес и продажи', w: { biz: 3 } },
      { t: 'Учёба и исследования', w: { research: 3 } },
      { t: 'Автоматизация рутины', w: { lazy: 2, agent: 2 } },
    ],
  },
  {
    id: 'hours',
    q: 'Сколько часов в неделю ИИ тебе экономит?',
    options: [
      { t: 'Меньше 2', v: 1, w: { research: 1 } },
      { t: '2–5 часов', v: 3.5, w: { samurai: 1 } },
      { t: '5–10 часов', v: 7.5, w: { biz: 1, content: 1 } },
      { t: '10–20 часов', v: 15, w: { lazy: 2, arch: 1 } },
      { t: '20+ часов', s: 'почти ещё одна работа', v: 25, w: { lazy: 3, agent: 1 } },
    ],
  },
  {
    id: 'crazy',
    q: 'Самое безумное, что ты сделал с ИИ?',
    options: [
      { t: 'Запустил продукт за выходные', w: { vibe: 2, biz: 2 } },
      { t: 'Оставил агента работать на ночь', w: { agent: 3 } },
      { t: 'Спорил с ним в 3 ночи и проиграл', w: { samurai: 2, research: 1 } },
      { t: 'Сделал ролик целиком нейросетями', w: { content: 3 } },
      { t: 'Собрал систему, где ИИ говорит с ИИ', w: { arch: 3, agent: 1 } },
      { t: 'Доверил ему решение, которое боялся принять', w: { biz: 1, research: 1, samurai: 1 } },
    ],
  },
  {
    id: 'prompts',
    q: 'Сколько промптов в день ты пишешь?',
    options: [
      { t: 'До 10', s: 'но каждый точный', v: 7, w: { lazy: 2 } },
      { t: '10–30', v: 20, w: { biz: 1, content: 1 } },
      { t: '30–100', v: 60, w: { arch: 1, vibe: 1 } },
      { t: '100+', v: 150, w: { samurai: 2, vibe: 1 } },
      { t: 'Не считаю, я живу в чате', v: 250, w: { samurai: 3 } },
    ],
  },
  {
    id: 'plan',
    q: 'Твой план на 2027?',
    options: [
      { t: 'Запустить свой ИИ-продукт', short: 'свой ИИ-продукт', w: { biz: 2, arch: 1 } },
      { t: 'Армия агентов вместо рутины', short: 'армия агентов', w: { agent: 3 } },
      { t: 'Разобраться глубоко: ML, дообучение', short: 'глубже в ML', w: { research: 2, arch: 1 } },
      { t: 'Зарабатывать на ИИ-навыках', short: 'монетизировать ИИ', w: { biz: 2, content: 1 } },
      { t: 'Чтобы ИИ работал, а я — нет', short: 'ИИ работает, я — нет', w: { lazy: 3 } },
    ],
  },
];

// rarity — базовая «редкость» в %, оценочная модель (заменить реальным распределением после ~1000 прохождений).
const ARCHETYPES = {
  arch: {
    name: 'ИИ-архитектор', rarity: 6,
    tagline: 'Ты не пишешь промпты — ты проектируешь системы, где промпты пишут себя сами.',
    desc: 'Видишь пайплайн там, где другие видят чат. Модели для тебя — детали конструктора, а лучший код — тот, что работает без тебя.',
  },
  samurai: {
    name: 'Промпт-самурай', rarity: 14,
    tagline: 'Один точный промпт вместо десяти уточнений. Твой чат — это додзё.',
    desc: 'Ты знаешь, как говорить с моделью, чтобы она выдала лучшее с первого раза. Контекст, роль, формат — на автомате.',
  },
  agent: {
    name: 'Агентовод', rarity: 5,
    tagline: 'Пока ты спишь, твои агенты работают. И их становится больше.',
    desc: 'Ты не делаешь задачи — ты раздаёшь их агентам и принимаешь результат. Твой главный навык 2026 — делегировать машинам.',
  },
  biz: {
    name: 'Нейро-предприниматель', rarity: 9,
    tagline: 'ИИ для тебя — не игрушка, а сотрудник месяца без зарплаты.',
    desc: 'Считаешь ИИ в часах и деньгах. Проверяешь гипотезы за вечер и запускаешь то, на что раньше нужна была команда.',
  },
  content: {
    name: 'Контент-алхимик', rarity: 13,
    tagline: 'Из одной идеи — десять форматов. Нейросети — твоя студия и монтажка.',
    desc: 'Ты превращаешь мысли в тексты, картинки и ролики быстрее, чем другие пишут ТЗ. Вкус — твоё главное преимущество.',
  },
  vibe: {
    name: 'Вайб-кодер', rarity: 10,
    tagline: 'Описываешь, ИИ пишет, ты деплоишь. Продукт за выходные — обычная пятница.',
    desc: 'Скорость — твоё всё. Ты держишь в голове идею, а не синтаксис, и шипишь раньше, чем остальные дочитают документацию.',
  },
  research: {
    name: 'Нейро-исследователь', rarity: 11,
    tagline: 'Задаёшь вопросы, которых ИИ не ждал, и знаешь, где он ошибается.',
    desc: 'Для тебя нейросеть — собеседник и лаборатория. Ты проверяешь источники и разбираешься, как всё устроено внутри.',
  },
  lazy: {
    name: 'Ленивый гений', rarity: 8,
    tagline: 'Автоматизировал всё, что повторяется дважды. Работаешь меньше — успеваешь больше.',
    desc: 'Ты не любишь рутину, и ИИ это знает. Твой рабочий день короче, чем у коллег, а результатов — больше.',
  },
};
const ORDER = ['arch', 'agent', 'biz', 'vibe', 'lazy', 'research', 'content', 'samurai'];

/* ============================== ЛОГИКА ============================== */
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

  const hours = QUESTIONS[2].options[answers[2]].v;
  const prompts = QUESTIONS[4].options[answers[4]].v;
  const yearHours = Math.round((hours * 48) / 5) * 5 || 5;
  const yearPrompts = Math.round((prompts * 300) / 100) * 100;

  // Редкость: база архетипа × «экстремальность» ответов, плюс детерминированный сдвиг от комбинации.
  let r = A.rarity;
  if (hours >= 25) r *= 0.75;
  if (prompts >= 150) r *= 0.8;
  if (score[key] >= 12) r *= 0.8;
  const hash = answers.reduce((h, a, i) => (h * 31 + a * (i + 7)) % 997, 7);
  r = r + ((hash % 5) - 2) * 0.4;
  const rarity = Math.max(1, Math.min(19, Math.round(r)));

  return {
    key, ...A, rarity, yearHours, yearPrompts,
    workDays: Math.round(yearHours / 8),
    tool: QUESTIONS[0].options[answers[0]].short,
    plan: QUESTIONS[5].options[answers[5]].short,
    answers: answers.slice(),
  };
}

const fmt = (n) => n.toLocaleString('ru-RU').replace(/ | /g, ' ');

/* ============================== ЭКРАНЫ ============================== */
function show(id) {
  ['s-intro', 's-quiz', 's-loading', 's-result'].forEach((s) => { $(s).hidden = s !== id; });
  window.scrollTo(0, 0);
}

function renderQuestion() {
  const i = state.step, Q = QUESTIONS[i];
  $('q-count').textContent = `${i + 1}/${QUESTIONS.length}`;
  $('q-kicker').textContent = `Вопрос ${i + 1} из ${QUESTIONS.length}`;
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
  const texts = ['Считаю твой 2026…', 'Сверяю промпты…', 'Определяю архетип…'];
  let k = 0;
  const iv = setInterval(() => { k = (k + 1) % texts.length; $('loading-text').textContent = texts[k]; }, 550);
  const R = compute(state.answers);
  state.result = R;
  const [blob] = await Promise.all([drawCard(R), new Promise((r) => setTimeout(r, fast ? 0 : 1500))]);
  clearInterval(iv);
  $('loading-text').textContent = texts[0];

  if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
  state.blobUrl = URL.createObjectURL(blob);
  state.file = new File([blob], `moi-ii-${CONFIG.YEAR}-${R.key}.png`, { type: 'image/png' });
  const img = $('card-img');
  img.src = state.blobUrl;
  img.alt = `Карточка: мой ИИ-архетип ${CONFIG.YEAR} — ${R.name}. Редкость ${R.rarity}%. ${fmt(R.yearHours)} часов сэкономлено, ${fmt(R.yearPrompts)} промптов за год. Отметь ${handle()}.`;
  $('r-title').textContent = R.name;
  $('r-desc').textContent = R.desc;
  $('r-bonus-arch').textContent = `«${R.name}»`;
  const bl = document.getElementById('btn-bonus'); if (bl) bl.href = `bonus.html#${R.key}`;
  show('s-result');
  $('r-title').focus({ preventScroll: true });
  track('result_view', { archetype: R.key, rarity: R.rarity });
}

/* ============================== КАРТОЧКА 1080×1920 ============================== */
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
  await Promise.all([F.black(100), F.xb(40), F.sb(40), F.rg(40)].map((f) => document.fonts.load(f, 'ИИAa0')));
}

function wrap(ctx, text, maxW) {
  // Токены: слова; составные слова можно перенести после дефиса («Нейро-/предприниматель»).
  const toks = [];
  text.split(' ').forEach((w, wi) => {
    const parts = w.replace(/-(?=[^-])/g, '-\u0001').split('\u0001'); // без lookbehind: старый Safari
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
// Подбирает размер шрифта, чтобы текст влез в maxLines строк и ни одна строка не была шире maxW.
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

  // Фон: почти чёрный, лаймовое свечение, сетка, огромное «26»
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

  // Верхняя строка (ниже зоны аватара Instagram ~0–200 px)
  let y = 236;
  ctx.fillStyle = C.lime; ctx.beginPath(); ctx.arc(PAD + 9, y - 11, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.text; ctx.font = F.xb(32);
  spaced(ctx, `МОЙ ИИ — ${CONFIG.YEAR}`, PAD + 32, y, 3);
  ctx.textAlign = 'right'; ctx.fillStyle = C.muted; ctx.font = F.sb(26);
  spaced(ctx, 'AI WRAPPED', W - PAD, y, 4);
  ctx.textAlign = 'left';

  // Рамка для стикера «Упоминание»
  y = 288;
  const boxH = 186, boxW = W - PAD * 2;
  rr(ctx, PAD, y, boxW, boxH, 36);
  ctx.fillStyle = 'rgba(198,255,61,0.07)'; ctx.fill();
  ctx.setLineDash([18, 14]); ctx.lineWidth = 4; ctx.strokeStyle = C.lime; ctx.stroke(); ctx.setLineDash([]);
  const t1a = 'Отметь ', t1b = handle(), t1c = ' —';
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

  // --- Вёрстка середины: сначала меряем, потом раскладываем по свободной высоте ---
  const QY = 1508, QS = 196;                // подвал: QR 196 px, заканчивается на 1704 (выше поля «Ответить»)
  const top = y + boxH, bottom = QY - 64;   // свободная зона между рамкой и подвалом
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

  // Архетип
  y = top + gA + 28;
  ctx.fillStyle = C.lime; ctx.font = F.xb(28);
  spaced(ctx, `ТВОЙ ИИ-АРХЕТИП ${CONFIG.YEAR}`, PAD, y, 5);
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

  // Редкость
  rr(ctx, PAD, y, W - PAD * 2, RH, 30); ctx.fillStyle = C.lime; ctx.fill();
  ctx.fillStyle = C.bg; ctx.font = F.xb(26);
  spaced(ctx, 'РЕДКОСТЬ АРХЕТИПА', PAD + 40, y + 54, 3);
  ctx.font = F.sb(30); ctx.fillText('чем меньше %, тем ты уникальнее', PAD + 40, y + 94);
  ctx.font = F.black(96); ctx.textAlign = 'right';
  ctx.fillText(`${R.rarity}%`, W - PAD - 36, y + 98);
  ctx.textAlign = 'left';
  y += RH + 24;

  // Статистика года: три плитки
  const gap = 20, tw = (W - PAD * 2 - gap * 2) / 3;
  const stats = [
    { v: `${fmt(R.yearHours)} ч`, l: ['часов', 'сэкономлено'] },
    { v: fmt(R.yearPrompts), l: ['промптов', 'за год'] },
    { v: R.tool, l: ['главный ИИ', 'года'] },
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

  // План на следующий год
  ctx.font = F.sb(32);
  const planPre = `${CONFIG.YEAR + 1} →  `;
  ctx.fillStyle = C.lime; ctx.fillText(planPre, PAD, y + 32);
  const px = PAD + ctx.measureText(planPre).width;
  let ps = 32; ctx.font = F.sb(ps);
  while (ctx.measureText(R.plan).width > W - PAD - px && ps > 22) { ps -= 2; ctx.font = F.sb(ps); }
  ctx.fillStyle = C.text; ctx.fillText(R.plan, px, y + 32);

  // Подвал: QR + ссылка (выше зоны «Отправить сообщение» ~1740–1920)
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
  ctx.fillStyle = C.text; ctx.font = F.xb(38); ctx.fillText('Узнай свой ИИ-2026:', fx, qy + 62);
  let us = 40; ctx.font = F.sb(us);
  const su = shortUrl();
  while (ctx.measureText(su).width > fw && us > 22) { us -= 2; ctx.font = F.sb(us); }
  ctx.fillStyle = C.lime; ctx.fillText(su, fx, qy + 116);
  ctx.fillStyle = C.muted; ctx.font = F.rg(28); ctx.fillText(`6 тапов · by ${handle()}`, fx, qy + 168);

  return new Promise((res) => cv.toBlob(res, 'image/png'));
}

/* ============================== ПОДЕЛИТЬСЯ ============================== */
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
  toast(ok ? `${text} скопирован` : `Ник: ${text}`);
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

async function share() {
  if (!state.file) return;
  track('share_click', { archetype: state.result.key });
  const data = { files: [state.file] };
  // Сам файл без текста: так Instagram в системном меню чаще предлагает «Истории».
  if (navigator.canShare && navigator.canShare(data)) {
    try {
      await navigator.share(data);
      track('share_done', { archetype: state.result.key });
      toast(`Не забудь стикер «Упоминание» → ${handle()}`);
    } catch (e) {
      if (e && e.name === 'AbortError') track('share_cancel');
      else { downloadCard(); openSheet('Системное меню не открылось, поэтому я сохранил картинку. Дальше 4 шага:'); track('share_fallback', { reason: e && e.name }); }
    }
    return;
  }
  downloadCard();
  openSheet(isInApp()
    ? 'Во встроенном браузере Instagram картинка может не сохраниться. Удержи палец на карточке → «Сохранить», или открой страницу в Safari/Chrome. Дальше:'
    : 'Картинка в загрузках / галерее. Теперь 4 шага:');
  track('share_fallback', { reason: 'unsupported' });
}

const isInApp = () => /Instagram|FBAN|FBAV/i.test(navigator.userAgent || '');

/* ============================== СТАРТ ============================== */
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

  // Демо/тест: ?demo=1[&a=1,0,3,5,2,1] — сразу результат; ?q=N — открыть вопрос N.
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

// Тестовый хук: data URL текущей карточки.
window.__cardDataURL = () => $('card-canvas').toDataURL('image/png');

init();
