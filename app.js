const $ = id => document.getElementById(id);
const KEY = 'iot-trainer-v1';
let state = { done: {}, code: {}, drafts: {}, scen: {}, best: 0 };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) } } catch (e) {}
let saveFailed = false;
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false } catch (e) { saveFailed = true } }

/* el('div.card', {props}, ...children); text children are always plain text, use html: for lesson markup */
function el(spec, props, ...kids) {
  const [tag, ...cls] = spec.split('.'), e = document.createElement(tag);
  if (cls.length) e.className = cls.join(' ');
  const { html, ...rest } = props || {};
  if (html != null) e.innerHTML = html;
  for (const [k, v] of Object.entries(rest)) k in e ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.filter(x => x != null)); return e;
}
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const btn = (text, onclick, cls = '') => el('button' + cls, { type: 'button', onclick }, text);
const link = (text, href, cls = '') => el('a.btn' + cls, { href }, text);
const fold = (title, ...kids) => el('details', null, el('summary', null, title), ...kids);
function screen(title, back, ...kids) {
  $('top').replaceChildren(...[back && el('a.btn.back', { href: back, 'aria-label': 'Back' }, '‹ Back'), el('h1', null, title), el('span.count')].filter(Boolean));
  $('view').replaceChildren(el('div.fade', null, saveFailed ? el('p.note', null, 'Progress cannot be saved. Turn off Private Browsing.') : null, ...kids));
}

/* one question at a time; items = {story, q, opts:[right,...], why, lesson} */
function quiz(box, items, onAnswer, onEnd) {
  let i = 0, score = 0; const missed = [];
  const step = () => {
    if (i === items.length) return onEnd(score, missed);
    const it = items[i], fb = el('div.fb', { 'aria-live': 'polite' });
    const opts = shuffle(it.opts.map((t, j) => ({ t, right: !j }))).map(o => {
      const b = btn(o.t, () => {
        opts.forEach(x => { x.b.disabled = true; if (x.right) x.b.classList.add('right') });
        if (o.right) score++; else { b.classList.add('wrong'); missed.push(it) }
        onAnswer?.(it, o.right);
        const next = btn(i + 1 < items.length ? 'Next question' : 'See result', () => { i++; step(); scrollTo(0, 0) }, '.go');
        next.style.width = '100%';
        fb.append(el('p', null, el('span.' + (o.right ? 'good' : 'poor'), null, o.right ? 'Correct. ' : 'Not this one. '), it.why), next);
        next.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, '.opt');
      return { ...o, b };
    });
    const bar = el('i'); bar.style.transform = `scaleX(${i / items.length})`;
    box.replaceChildren(el('div.fade', null, el('div.bar', null, bar), el('p.cap', null, `Question ${i + 1} of ${items.length}`),
      it.story ? el('p.story', null, it.story) : null, el('p.q', null, it.q), ...opts.map(o => o.b), fb));
  };
  step();
}
const review = missed => missed.length ? el('div', null, el('h3', null, 'Look at these again'),
  ...missed.map(m => fold(m.q, m.story ? el('p', null, m.story) : null, el('p', null, 'Answer: ' + m.opts[0]), el('p', null, m.why), link('Open the lesson', '#lesson-' + m.lesson)))) : null;
const lessonItems = L => L.quiz.map(([q, opts, why]) => ({ q, opts, why, lesson: L.id }));

/* ---------- Learn ---------- */
function learn() {
  const st = L => state.done[L.id]?.s || '', done = LESSONS.filter(st).length;
  const next = LESSONS.find(L => !st(L)), solved = TASKS.filter(t => state.code[t.id]).length, sc = SCENARIOS.filter((s, i) => state.scen[i]).length;
  const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const out = [el('section.board', null,
    el('h2', null, Math.round(done / LESSONS.length * 100) + '%'),
    el('p', null, `${done} of ${LESSONS.length} lessons, ${sc} of ${SCENARIOS.length} scenarios, ${solved} of ${TASKS.length} code tasks`),
    el('div.leds', { 'aria-hidden': 'true' }, ...LESSONS.map(L => el('i' + (st(L) && '.' + st(L))))),
    next ? link((done ? 'Continue: ' : 'Start: ') + next.title, '#lesson-' + next.id) : link('Take the mock paper again', '#lesson-mock'))];
  if (!installed) out.push(el('p.note', null, 'To use this as an app: in Safari tap Share, then Add to Home Screen. Do it before you study, because the app keeps its own progress.'));
  let g = '', list;
  LESSONS.forEach((L, i) => {
    if (L.group !== g) { g = L.group; list = el('div.list'); out.push(el('h2.group', null, g), list) }
    const r = state.done[L.id];
    list.append(el('a.row' + (r ? '.' + r.s : ''), { href: '#lesson-' + L.id }, el('b'), el('span', null, `${i + 1}. ${L.title}`),
      el('small', null, r ? (r.s === 'skip' ? 'Skipped' : `${r.score}/${L.quiz.length}`) : L.tags.includes('Must') ? 'Must' : '')));
  });
  screen('IoT exam trainer', null, ...out);
}

function codeBlock(src) {
  const b = btn('Copy', () => navigator.clipboard.writeText(src).then(() => b.textContent = 'Copied', () => b.textContent = 'Hold the code to copy'));
  return el('div', null, el('pre', null, src), el('p.cap', null, el('span'), b));
}

function lesson(id) {
  const i = LESSONS.findIndex(L => L.id === id), L = LESSONS[i];
  if (!L) return location.replace('#learn');
  const nextL = LESSONS[i + 1], tasks = TASKS.filter(t => t.lesson === id), parts = {};
  const goNext = nextL ? link('Next lesson: ' + nextL.title, '#lesson-' + nextL.id, '.go') : link('Back to all lessons', '#learn', '.go');
  parts.Learn = () => [el('p.story', { html: L.story }), L.body && el('div', { html: L.body }),
    ...(L.cards || []).map(([q, a]) => fold(q, el('p', null, a))),
    L.exam && el('h3', null, 'Write this in the exam'), L.exam && el('p.card', null, L.exam)];
  if (L.fig) parts.Circuit = () => [...L.fig.flatMap(([f, c]) => {
    const fig = el('figure', { tabIndex: 0 }, el('img', { src: `s/${f}.svg`, alt: c }));
    const b = btn('Zoom in', () => { b.textContent = fig.classList.toggle('big') ? 'Fit screen' : 'Zoom in' });
    return [fig, el('p.cap', null, el('span', null, c), b)];
  }), L.wires && el('p', null, 'Draw it on paper first. Then check your wires:'), L.wires && fold('What connects to what', el('ul', null, ...L.wires.map(w => el('li', null, w))))];
  if (L.code || L.try) parts.Code = () => [...(L.code || []).flatMap(([t, src]) => [el('h3', null, t), codeBlock(src)]),
    L.body2 && el('div', { html: L.body2 }),
    ...[L.try, L.try2].filter(Boolean).flatMap(([q, a]) => [el('h3', null, 'Try it on paper'), el('p', null, q), fold('Show the answer', codeBlock(a))]),
    tasks.length ? el('h3', null, 'Now write it yourself') : null, tasks.length ? taskList(tasks) : null];
  parts.Quiz = () => {
    const box = el('div');
    quiz(box, lessonItems(L), null, (score, missed) => {
      state.done[id] = { s: 'done', score }; save(); $('skip')?.remove();
      box.replaceChildren(el('p.score', null, `${score}/${L.quiz.length}`), el('p', null, score === L.quiz.length ? 'All correct.' : 'Read the ones you missed, then move on.'),
        ...[review(missed)].filter(Boolean), el('div.next', null, tasks.length ? link('Write the code', '#task-' + tasks[0].id) : null, goNext));
    });
    return [box];
  };
  const names = Object.keys(parts), body = el('div');
  const segs = names.map(n => btn(n, () => open(n)));
  const open = n => {
    segs.forEach((b, k) => b.setAttribute('aria-pressed', names[k] === n));
    const after = names[names.indexOf(n) + 1];
    body.replaceChildren(el('div.fade', null, ...parts[n]().filter(Boolean),
      after ? el('div.next', null, btn(after === 'Quiz' ? 'Take the quiz' : `Next: ${after}`, () => open(after), '.go'))
        : el('div.next', null, el('button', { type: 'button', id: 'skip', onclick: () => {
          if (!state.done[id]) { state.done[id] = { s: 'skip' }; save() }
          location.hash = nextL ? 'lesson-' + nextL.id : 'learn';
        } }, 'Skip this quiz'))));
    scrollTo(0, 0);
  };
  screen(L.title, '#learn', el('div.seg', { role: 'group', 'aria-label': 'Lesson parts' }, ...segs), body);
  $('top').lastChild.textContent = `${i + 1}/${LESSONS.length}`;
  open('Learn');
}

/* ---------- MCQs ---------- */
function mcq() {
  const box = el('div');
  const start = () => { quiz(box, shuffle(LESSONS.flatMap(lessonItems)).slice(0, 10), null, (score, missed) => {
    state.best = Math.max(state.best, score); save();
    box.replaceChildren(el('p.score', null, `${score}/10`), el('p', null, `Best so far: ${state.best}/10`), ...[review(missed)].filter(Boolean),
      el('div.next', null, btn('Another 10 questions', () => { start(); scrollTo(0, 0) }, '.go')));
  }) };
  box.append(el('p.story', null, `10 questions, mixed from all ${LESSONS.length} lessons. A new set every time.`),
    el('p', null, state.best ? `Best so far: ${state.best}/10` : 'You have not tried this yet.'), el('div.next', null, btn('Start', start, '.go')));
  screen('MCQs', null, box);
}

/* ---------- Scenarios ---------- */
function scenarios() {
  const box = el('div'), all = SCENARIOS.map(([story, q, opts, why, lesson], n) => ({ story, q, opts, why, lesson, n }));
  const intro = () => {
    const left = all.filter(s => !state.scen[s.n]), run = list => {
      quiz(box, shuffle(list).slice(0, 5), (it, right) => { if (right) { state.scen[it.n] = 1; save() } }, (score, missed) =>
        box.replaceChildren(el('p.score', null, `${score}/${score + missed.length}`), ...[review(missed)].filter(Boolean), el('div.next', null, btn('Continue', intro, '.go'))));
      scrollTo(0, 0);
    };
    box.replaceChildren(el('p.story', null, 'A real situation goes wrong or needs a plan. You decide what to do.'),
      el('p', null, `${all.length - left.length} of ${all.length} solved. The ones you miss come back.`),
      el('div.next', null, btn(left.length ? `Solve ${Math.min(5, left.length)} now` : 'Practise 5 again', () => run(left.length ? left : all), '.go')));
  };
  intro(); screen('Scenarios', null, box);
}

/* ---------- Code ---------- */
const taskList = list => el('div.list', null, ...list.map(t => el('a.row' + (state.code[t.id] ? '.done' : ''), { href: '#task-' + t.id }, el('b'), el('span', null, t.title), el('small', null, t.level))));
function code() {
  screen('Write code', null, el('p.story', null, 'Type the program. A pretend ESP32 runs it, presses the buttons and turns the knobs, then tells you what happened.'),
    el('p', null, `${TASKS.filter(t => state.code[t.id]).length} of ${TASKS.length} solved`), taskList(TASKS));
}
function runTask(id, src) {   // in a worker, so an endless loop cannot freeze the app
  return new Promise(done => {
    const w = new Worker('worker.js'), end = r => { clearTimeout(timer); w.terminate(); done(r) };
    const timer = setTimeout(() => end({ ok: false, error: 'Your code never finishes. Look for a while or for loop that cannot end.', results: [] }), 5000);
    w.onmessage = e => end(e.data);
    w.onerror = () => end({ ok: false, error: 'The checker could not start. Close the app and open it again.', results: [] });
    w.postMessage({ id, code: src });
  });
}
const KEYS = ['Tab', '{', '}', '(', ')', ';', '=', '<', '>', '"', '&&', '#', '//', 'digitalWrite(', 'digitalRead(', 'analogRead(', 'analogWrite(', 'pinMode(', 'delay(', 'HIGH', 'LOW'];
function task(id) {
  const t = TASKS.find(x => x.id === id);
  if (!t) return location.replace('#code');
  const ta = el('textarea', { id: 'src', value: state.drafts[id] ?? EMPTY, spellcheck: false, autocapitalize: 'off', autocomplete: 'off', 'autocorrect': 'off', 'aria-label': 'Your code', wrap: 'off' });
  const fit = () => { ta.rows = Math.max(12, ta.value.split('\n').length + 1) };
  const keep = () => { state.drafts[id] = ta.value; save(); fit() };
  const put = s => { ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); keep() };
  ta.oninput = keep;
  ta.onkeydown = e => {   // Enter keeps the indent
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const line = ta.value.slice(0, ta.selectionStart).split('\n').pop();
    put('\n' + line.match(/^ */)[0] + (/\{\s*$/.test(line) ? '  ' : ''));
  };
  ta.onfocus = () => document.body.classList.add('typing');
  ta.onblur = () => document.body.classList.remove('typing');
  const keys = el('div.keys', { role: 'group', 'aria-label': 'Code keys' }, ...KEYS.map(k => {
    const b = btn(k, () => put(k === 'Tab' ? '  ' : k));
    b.onpointerdown = b.onmousedown = e => e.preventDefault();   // keep the keyboard open
    return b;
  }));
  const res = el('div', { 'aria-live': 'polite' });
  const check = btn('Run and check', async () => {
    ta.blur(); check.disabled = true; check.textContent = 'Running';
    const r = await runTask(id, ta.value);
    check.disabled = false; check.textContent = 'Run and check';
    if (r.ok) { state.code[id] = 1; save() }
    const n = TASKS[TASKS.indexOf(t) + 1];
    res.replaceChildren(el('div.card.fade', null, el('p', null, el('span.' + (r.ok ? 'good' : 'poor'), null, r.ok ? 'It works.' : 'Not yet.'), r.error ? ' ' + r.error : ''),
      el('ul.res', null, ...r.results.map(([ok, label]) => el('li', null, el('span.' + (ok ? 'good' : 'poor'), null, ok ? '✓' : '✗'), label))),
      r.ok ? (n ? link('Next task: ' + n.title, '#task-' + n.id, '.go') : link('All code tasks', '#code', '.go')) : null));
    res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, '.go');
  let sure = false;
  const reset = btn('Start over', () => {
    if (!sure) { sure = true; reset.textContent = 'Tap again to erase'; setTimeout(() => { sure = false; reset.textContent = 'Start over' }, 3000); return }
    ta.value = EMPTY; keep(); res.replaceChildren(); sure = false; reset.textContent = 'Start over';
  });
  screen(t.title, '#code', el('p.story', null, t.story), el('ul', null, ...t.need.map(n => el('li', null, n))),
    el('div.edit', null, keys, ta), el('div.two', null, reset, check), res,
    fold('Hint', el('p', null, t.hint)), fold('Show a correct answer', el('p', null, 'Try first. Your code does not need to look the same.'), codeBlock(t.answer)),
    el('div.next', null, link('Read the lesson', '#lesson-' + t.lesson)));
  fit();
}

/* ---------- moving between screens ---------- */
const TABS = { learn, mcq, scenarios, code }, scrolls = {};
let here = null;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
function route() {
  const h = location.hash.slice(1), m = h.match(/^(lesson|task)-(\w+)$/);
  document.body.classList.remove('typing');
  here = h;
  const tab = m ? (m[1] === 'lesson' ? 'learn' : 'code') : TABS[h] ? h : 'learn';
  document.querySelectorAll('#tabs a').forEach(a => a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  m ? (m[1] === 'lesson' ? lesson : task)(m[2]) : TABS[tab]();
  scrollTo(0, m ? 0 : scrolls[h] || 0);
}
addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) scrolls[here] = scrollY }, true);
addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
