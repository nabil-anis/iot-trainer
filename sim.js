/* A small pretend ESP32. It turns simple Arduino code into JavaScript and runs it on a fake clock,
   so a task is checked by what the circuit DOES, not by matching the text.
   shortcut: covers only the Arduino subset used in these lessons; extend transpile() if lessons need more. */
class CodeError extends Error {}
const STOP = {};
const TYPES = 'int|long|byte|float|double|bool|boolean|char|String|uint8_t|uint16_t|uint32_t';
const WHOLE = /^(int|long|byte|uint)/;

function transpile(src) {
  // phones like to type curly quotes
  src = src.replace(/\r/g, '').replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\u00a0/g, ' ');
  const strings = [];
  let s = src.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])'|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, m =>
    m[0] === '/' ? m.replace(/[^\n]/g, ' ') : `__S${strings.push(m) - 1}__`);
  const lines = s.split('\n');
  const fail = (i, msg) => { throw new CodeError(`Line ${i + 1}: ${msg}`) };

  // brackets
  const open = [], pair = { ')': '(', '}': '{', ']': '[' };
  lines.forEach((l, i) => {
    if (l.includes('"')) fail(i, 'a text is missing its closing quote "');
    for (const c of l) {
      if ('({['.includes(c)) open.push([c, i]);
      else if (pair[c]) {
        const o = open.pop();
        if (!o) fail(i, `there is an extra ${c}`);
        if (o[0] !== pair[c]) fail(i, `${c} does not match the ${o[0]} from line ${o[1] + 1}`);
      }
    }
  });
  if (open.length) { const [c, i] = open.pop(); fail(i, `this ${c} is never closed`) }

  // semicolons, #define, = inside if
  let depth = 0;
  lines.forEach((l, i) => {
    const t = l.trim();
    if (t.startsWith('#')) {
      const d = t.match(/^#define\s+(\w+)\s+(.+)$/);
      if (/^#define/.test(t)) {
        if (!d) fail(i, 'write it like: #define LED 2');
        if (t.endsWith(';')) fail(i, '#define has no semicolon at the end');
        if (d[2].startsWith('=')) fail(i, '#define has no = sign. Write: #define LED 2');
        lines[i] = `const ${d[1]} = ${d[2]};`;
      } else lines[i] = '';
      return;
    }
    for (const c of l) { if (c === '(') depth++; if (c === ')') depth-- }
    if (!t || depth > 0 || /[;{},(+\-*\/=<>&|?:]$/.test(t)) return;
    const next = (lines.slice(i + 1).find(x => x.trim()) || '').trim();
    if (/^[{)&|+*\/=?:<>.]/.test(next)) return;
    if (/^(\}\s*)?else$/.test(t)) return;
    const head = t.match(/^(?:\}\s*)?(?:else\s+)?(?:if|for|while)\s*(?=\()/);
    if (head) {
      let k = head[0].length, n = 0;
      do { if (t[k] === '(') n++; if (t[k] === ')') n--; k++ } while (n && k < t.length);
      if (k >= t.length) return;   // the body is on the next line
    }
    fail(i, 'the ; at the end is missing');
  });
  s = lines.join('\n');
  for (const m of s.matchAll(/\b(?:if|while)\s*\(/g)) {
    let k = m.index + m[0].length, n = 1;
    const from = k;
    for (; n && k < s.length; k++) { if (s[k] === '(') n++; if (s[k] === ')') n-- }
    if (/(^|[^=!<>])=([^=]|$)/.test(s.slice(from, k - 1)))
      fail(s.slice(0, m.index).split('\n').length - 1, 'use == to compare. One = puts a value in a box');
  }

  // types
  s = s.replace(new RegExp(`\\(\\s*(?:${TYPES})\\s*\\)`, 'g'), '')
       .replace(/\b(\d+\.?\d*)(?:UL|LU|L|U|F)\b/gi, '$1')
       .replace(new RegExp(`\\b(?:void|${TYPES})\\s+(\\w+)\\s*\\(([^()]*)\\)(\\s*)\\{`, 'g'), (m, name, params, gap) =>
         `function ${name}(${params.split(',').map(p => p.trim().split(/[\s*&]+/).pop()).filter(p => p && p !== 'void').join(', ')})${gap}{`);
  const ints = [];
  const decl = new RegExp(`\\b((?:(?:const|unsigned|static|volatile)\\s+)*)(${TYPES})\\b(?:\\s+(?:int|long)\\b)?[\\s*]+(?=[A-Za-z_])`, 'g');
  let out = '', last = 0, m;
  while ((m = decl.exec(s))) {
    if (/static/.test(m[1])) throw new CodeError('This checker does not know "static". Put that variable above setup().');
    let end = decl.lastIndex, n = 0, parts = [''];
    for (; end < s.length && !(s[end] === ';' && n === 0); end++) {
      const c = s[end];
      if ('({['.includes(c)) n++;
      if (')}]'.includes(c)) n--;
      if (c === ',' && n === 0) parts.push(''); else parts[parts.length - 1] += c;
    }
    const whole = WHOLE.test(m[2]);
    out += s.slice(last, m.index) + 'let ' + parts.map(p => {
      const a = p.match(/^\s*(\w+)\s*\[[^\]]*\]\s*(?:=\s*\{([\s\S]*)\})?\s*$/);
      if (a) return `${a[1]} =/**/ [${a[2] || ''}]`;
      const v = p.match(/^\s*(\w+)\s*(?:=([\s\S]*))?$/);
      if (!v) throw new CodeError(`I cannot read this: ${m[2]} ${p.trim()}`);
      if (whole) ints.push(v[1]);
      return `${v[1]} =/**/ ${v[2] ? (whole ? `$int(${v[2]})` : v[2]) : 0}`;
    }).join(', ');
    last = decl.lastIndex = end;
  }
  s = out + s.slice(last);
  for (const n of new Set(ints))
    s = s.replace(new RegExp(`(^|[^\\w.=!<>])${n}(\\s*)=(?!=|/)([^;=]+);`, 'g'), (m, a, b, e) => `${a}${n}${b}= $int(${e});`);
  return s.replace(/__S(\d+)__/g, (m, i) => strings[i]);
}

/* env: press {pin: [[from,to],...]}, analog {pin: t=>0..4095}, cm: t=>distance (0 = no echo), out: [pins] */
function simulate(code, env, T) {
  const js = transpile(code);
  let now = 0, serialOn = false, trigUp = null, ready = false;
  const modes = {}, writes = {}, log = [];
  const pass = ms => { now += ms; if (now > T) throw STOP };
  const wired = (pin, ok) => { if (!ok) throw new CodeError(`Nothing is wired for that on GPIO ${pin}. Check your pin numbers.`) };
  const write = (pin, v) => {
    pass(0.005);
    wired(pin, env.out?.includes(pin) || (env.cm && pin === 5));
    (writes[pin] ||= []).push([now, v]);
  };
  const say = x => {
    if (!serialOn) throw new CodeError('Add Serial.begin(115200); in setup() before you print.');
    return typeof x === 'number' && !Number.isInteger(x) ? x.toFixed(2) : String(typeof x === 'boolean' ? +x : x ?? '');
  };
  const api = {
    HIGH: 1, LOW: 0, INPUT: 'INPUT', OUTPUT: 'OUTPUT', INPUT_PULLUP: 'INPUT_PULLUP',
    $int: Math.trunc, int: Math.trunc, long: Math.trunc, float: Number,
    pinMode: (p, m) => {
      if (!['INPUT', 'OUTPUT', 'INPUT_PULLUP'].includes(m)) throw new CodeError('pinMode needs OUTPUT, INPUT or INPUT_PULLUP.');
      modes[p] = m;
    },
    digitalWrite: (p, v) => {
      if (modes[p] !== 'OUTPUT') throw new CodeError(`GPIO ${p} is not an OUTPUT yet. Add pinMode in setup().`);
      write(p, v ? 255 : 0);
      if (env.cm && p === 5) { if (v) trigUp ??= now; else { if (trigUp !== null) ready = now - trigUp >= 0.0099; trigUp = null } }
    },
    analogWrite: (p, v) => {
      v = Math.trunc(v);
      if (!(v >= 0 && v <= 255)) throw new CodeError(`analogWrite got ${Math.round(v)}. It takes only 0 to 255. Use map().`);
      write(p, v);
    },
    digitalRead: p => {
      pass(0.005);
      if (writes[p]) return +(api._at(p, now) > 0);
      wired(p, env.press?.[p]);
      if (modes[p] !== 'INPUT_PULLUP') throw new CodeError(`The button on GPIO ${p} floats. Use pinMode(${p}, INPUT_PULLUP).`);
      return env.press[p].some(([a, b]) => now >= a && now < b) ? 0 : 1;
    },
    analogRead: p => { pass(0.05); wired(p, env.analog?.[p]); return Math.trunc(env.analog[p](now)) },
    pulseIn: (p, level, timeout = 1000000) => {
      wired(p, env.cm && p === 18);
      if (!ready) throw new CodeError('The sensor did not shout. TRIG needs HIGH for 10 microseconds, then LOW, before pulseIn().');
      ready = false;
      const us = env.cm(now) * 58;
      if (!us || us > timeout) { pass(timeout / 1000); return 0 }
      pass(us / 1000); return Math.round(us);
    },
    delay: ms => pass(+ms || 0), delayMicroseconds: us => pass(us / 1000),
    millis: () => Math.trunc(now), micros: () => Math.trunc(now * 1000),
    map: (x, a, b, c, d) => Math.trunc((x - a) * (d - c) / (b - a)) + c,
    constrain: (x, a, b) => Math.min(Math.max(x, a), b), abs: Math.abs, min: Math.min, max: Math.max,
    Serial: {
      begin: () => { serialOn = true }, print: x => { pass(0.01); log.push([now, say(x)]) },
      println: x => { pass(0.01); log.push([now, say(x) + '\n']) }
    },
    _at: (p, t) => { let v = 0; for (const [a, b] of writes[p] || []) { if (a > t) break; v = b } return v }
  };
  const names = Object.keys(api).filter(k => k !== '_at');
  try {
    const f = new Function(...names, `"use strict";${js}\n;return [typeof setup === "function" && setup, typeof loop === "function" && loop]`);
    const [setup, loop] = f(...names.map(k => api[k]));
    if (!setup || !loop) throw new CodeError(`Your code needs void ${setup ? 'loop' : 'setup'}() { }`);
    setup();
    for (;;) { loop(); pass(0.02) }
  } catch (e) {
    if (e !== STOP) {
      if (e instanceof CodeError) throw e;
      const word = e.name === 'ReferenceError' && e.message.match(/(?:variable: )?(\w+)(?: is not defined)?$/);
      if (word) throw new CodeError(`I do not know the word "${word[1]}". Check the spelling and capital letters.`);
      const call = e.message.match(/([\w.]+) is not a function/);
      if (call) throw new CodeError(`"${call[1]}" is not a command. Check the spelling.`);
      throw new CodeError(e.name === 'SyntaxError' ? 'Something is typed wrong. Check commas, brackets and spelling.' : e.message);
    }
  }
  return {
    at: api._at, on: (p, t) => api._at(p, t) > 0, writes: p => writes[p] || [],
    text: (a = 0, b = T) => log.filter(x => x[0] >= a && x[0] < b).map(x => x[1]).join('')
  };
}

function checkTask(task, code) {
  try {
    const results = task.test((env, T) => simulate(code, { ...env, out: task.out }, T), code);
    return { ok: results.every(r => r[0]), results };
  } catch (e) {
    return { ok: false, error: e instanceof CodeError ? e.message : 'This code could not be checked.', results: [] };
  }
}
if (typeof module !== 'undefined') module.exports = { simulate, checkTask, transpile };
