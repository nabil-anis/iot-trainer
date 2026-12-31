// node test.js : every model answer must pass, and common mistakes must fail with a clear message
const assert = require('assert'), fs = require('fs');
const { checkTask } = require('./sim.js'), { TASKS, SCENARIOS, EMPTY } = require('./practice.js');
const LESSONS = new Function(fs.readFileSync(__dirname + '/lessons.js', 'utf8') + ';return LESSONS')();
const T = id => TASKS.find(t => t.id === id), ids = new Set(LESSONS.map(l => l.id));

for (const t of TASKS) {
  assert(ids.has(t.lesson), t.id);
  const good = checkTask(t, t.answer);
  assert(good.ok, t.id + ' ' + JSON.stringify(good));
  assert(!checkTask(t, EMPTY).ok, t.id + ' passes with empty code');
}
for (const s of SCENARIOS) assert(s[2].length === 3 && ids.has(s[4]), s[0]);
for (const l of LESSONS) for (const [f] of l.fig || []) assert(fs.existsSync(`${__dirname}/s/${f}.svg`), f);

const bad = (id, from, to, msg) => {
  assert(T(id).answer.includes(from), from);
  const r = checkTask(T(id), T(id).answer.replace(from, to));
  assert(!r.ok, `${id}: "${to}" should fail`);
  if (msg) assert.match(r.error || '', msg);
};
bad('blink', 'delay(1000);', 'delay(1000)', /Line 9: the ; /);
bad('blink', 'pinMode(', 'pinmode(', /"pinmode"/);
bad('blink', '#define LED 2', '#define LED 2;', /no semicolon/);
bad('blink', 'pinMode(LED, OUTPUT);', '', /not an OUTPUT/);
bad('doorbell', '== LOW', '= LOW', /use ==/);
bad('doorbell', '== LOW', '== HIGH');
bad('doorbell', 'INPUT_PULLUP', 'INPUT', /floats/);
bad('doorbell', '} else {', 'else {', /does not match|never closed/);
bad('locker', '&&', '||');
bad('locker', 'pressed"', 'pressed', /quote/);
bad('toggle', 'lastButton == HIGH && ', '');
bad('dimmer', 'map(value, 0, 4095, 0, 255)', 'value', /0 to 255/);
bad('voltage', 'value * 3.3 / 4095.0', 'value / 4095 * 3.3');
bad('distance', 'delayMicroseconds(10);', '', /did not shout/);
bad('parking', 'd > 0 && ', '');

// other correct ways to write it must pass
const ok = (id, code) => { const r = checkTask(T(id), code); assert(r.ok, id + JSON.stringify(r)) };
ok('blink', 'const int led = 2;\nint s = 0;\nvoid setup()\n{\n  pinMode(led, OUTPUT);\n}\nvoid loop()\n{\n  s = !s;\n  digitalWrite(led, s);\n  delay(1000);\n}');
ok('doorbell', 'void setup(){pinMode(15,INPUT_PULLUP);pinMode(2,OUTPUT);}\nvoid loop(){digitalWrite(2, !digitalRead(15));}');
ok('locker', 'int a, b;\nvoid setup() {\n Serial.begin(9600);\n pinMode(15, INPUT_PULLUP); pinMode(13, INPUT_PULLUP); pinMode(2, OUTPUT);\n}\nvoid loop() {\n a = digitalRead(15);\n b = digitalRead(13);\n if (a == LOW\n   && b == LOW)\n {\n  Serial.println(\u201cboth buttons pressed\u201d);\n  digitalWrite(2, HIGH);\n }\n else\n  digitalWrite(2, LOW);\n}');
ok('dimmer', 'void setup() {}\nvoid loop() {\n  analogWrite(2, analogRead(34) / 16);\n}');
ok('parking', 'float readCm() {\n digitalWrite(5, LOW); delayMicroseconds(2);\n digitalWrite(5, HIGH); delayMicroseconds(10);\n digitalWrite(5, LOW);\n return pulseIn(18, HIGH, 30000) / 58.0;\n}\nvoid setup() { pinMode(5, OUTPUT); pinMode(18, INPUT); pinMode(2, OUTPUT); }\nvoid loop() {\n float d = readCm();\n digitalWrite(2, d > 0 && d < 15);\n delay(60);\n}');
console.log(`ok: ${LESSONS.length} lessons, ${TASKS.length} code tasks, ${SCENARIOS.length} scenarios`);
