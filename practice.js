/* Scenarios: [story, question, [RIGHT, wrong, wrong], why, lesson id] ; options are shuffled on screen */
const SCENARIOS = [
['A shop door needs a bell that rings only while a visitor presses the button.', 'Which code idea fits?', ['Read the button in loop() and copy its state to the output', 'Read the button once in setup()', 'Flip the output on every press'], 'setup() reads only once. Flipping would keep the bell ringing after the visitor lets go.', 'button'],
['You wired a button from GPIO 15 to GND. The LED switches on and off by itself, even when nobody touches the button.', 'What is the most likely mistake?', ['pinMode is INPUT, not INPUT_PULLUP', 'The delay is too long', 'The LED has a resistor'], 'With plain INPUT the pin floats and reads random values.', 'button'],
['Your friend uses INPUT_PULLUP and writes: if (digitalRead(15) == HIGH) turn the LED on.', 'What will they see?', ['LED on normally, off while pressed', 'LED on only while pressed', 'LED never on'], 'With a pull-up, not pressed is HIGH and pressed is LOW.', 'button'],
['A bank locker must open only when the manager and the customer press their buttons together.', 'Which symbol joins the two checks?', ['&&', '||', '!'], '&& means AND. Both must be true.', 'twobtn'],
['A table lamp has one button. Press for on, press again for off. But when you hold the button, the lamp flickers.', 'What is missing?', ['Remembering the last button state', 'A second LED', 'A higher baud rate'], 'Act only at the moment HIGH changes to LOW, so holding counts as one press.', 'toggle'],
['A water tank sensor gives 0 V when empty and 3.3 V when full. analogRead() shows about 2048.', 'How full is the tank?', ['About half', 'Full', 'Almost empty'], '2048 is half of 4095.', 'adc'],
['Your project reads a sensor on an ADC2 pin. It works, but the readings fail after you add WiFi.', 'What is the best fix?', ['Move the sensor to an ADC1 pin, like GPIO 34', 'Use a longer delay', 'Use digitalRead()'], 'ADC2 pins do not work with analogRead while WiFi is on. ADC1 is GPIO 32 to 39.', 'adc'],
['A night lamp should glow at about one quarter of its full brightness.', 'Which line does that?', ['analogWrite(LED, 64);', 'analogWrite(LED, 25);', 'digitalWrite(LED, 64);'], 'The range is 0 to 255, so a quarter is about 64.', 'pwm'],
['You turn a knob slowly from low to high. The LED gets brighter, goes dark, and gets brighter again, several times.', 'What did you forget?', ['map() from 0-4095 to 0-255', 'The potentiometer', 'Serial.begin()'], 'The knob gives up to 4095 but PWM takes only 0 to 255.', 'potpwm'],
['A car parking sensor gets an echo time of 1160 microseconds.', 'How far is the wall?', ['20 cm', '58 cm', '116 cm'], '1160 / 58 = 20.', 'ultra'],
['A student connects the HC-SR04 ECHO pin straight to GPIO 18.', 'What is the problem?', ['5 V goes into a 3.3 V pin', 'The sensor will be too quiet', 'There is no problem'], 'A voltage divider brings 5 V down to about 3.3 V.', 'ultra'],
['A dustbin lid opens when a hand is closer than 10 cm. When nothing is in front of the sensor, the lid also opens.', 'Why?', ['No echo gives 0, and 0 is less than 10', 'The sensor is broken', 'The hand is too warm'], 'Check d > 0 && d < 10.', 'ultracode'],
['A robot car should turn left when you push the joystick left.', 'Which reading do you check?', ['analogRead(VRX)', 'digitalRead(SW)', 'analogRead(VRY)'], 'X is left and right. Y is up and down. SW is the click.', 'joy'],
['The joystick is not touched, but the robot slowly moves. The middle reads 1890, not 2048.', 'What do you do?', ['Print the values and set limits around the real middle', 'Buy a new ESP32', 'Remove the ADC'], 'This is calibration. Real joysticks are never perfect.', 'joy'],
['A greenhouse must show the temperature and how damp the air is, using one sensor.', 'Which part do you choose?', ['DHT11', 'HC-SR04', 'Potentiometer'], 'DHT11 measures temperature and humidity.', 'dht'],
['Your DHT11 prints "nan" many times. Your loop has delay(100).', 'What is the best first fix?', ['Wait about 2 seconds between readings', 'Use analogRead()', 'Read it faster'], 'The DHT11 is slow. nan means the reading failed.', 'dht'],
['A project needs a screen, a clock and a pressure sensor, but few pins are free.', 'Which way of connecting saves pins?', ['I2C: all share SDA and SCL', 'One analog pin for each', 'PWM'], 'Each device has its own address on the same two wires.', 'i2c'],
['Two I2C devices are on the same wires and both have address 0x3C.', 'What goes wrong?', ['Both answer together and the data mixes up', 'Nothing', 'The WiFi stops'], 'Each address on the bus must be different, like roll numbers.', 'i2c'],
['You want to switch on a lamp from a web page on your phone. The house has a router.', 'What should the ESP32 do?', ['Join as a Station and run a web server', 'Use only a push button', 'Use a voltage divider'], 'The phone asks for the page, and the ESP32 answers on port 80.', 'wifi2'],
['Two farm fields have ESP32 boards. There is no router and no internet. One board must tell the other when a gate opens.', 'What fits best?', ['ESP-NOW', 'A web server on the internet', 'DHT11'], 'ESP-NOW sends directly from board to board using the MAC address.', 'wifi3'],
];

/* Code tasks. test(run, code) returns [[passed, what was checked], ...]; run(world, ms) plays the code on the pretend ESP32 */
const near = (a, b, d) => Math.abs(a - b) <= d;
const EMPTY = 'void setup() {\n  \n}\n\nvoid loop() {\n  \n}\n';
/* length of each on/off stretch of a blinking pin, in ms */
function stretches(r, pin) {
  const w = r.writes(pin).filter((x, i, a) => !i || (x[1] > 0) !== (a[i - 1][1] > 0)), out = { on: [], off: [] };
  for (let i = 0; i + 1 < w.length; i++) out[w[i][1] > 0 ? 'on' : 'off'].push(w[i + 1][0] - w[i][0]);
  return out;
}
const blinkTest = (on, off) => run => {
  const s = stretches(run({}, 12000), 2);
  return [
    [s.on.length > 1 && s.on.every(x => near(x, on, 30)), `The light stays ON for ${on / 1000} s`],
    [s.off.length > 1 && s.off.every(x => near(x, off, 30)), `The light stays OFF for ${off / 1000} s`]
  ];
};
const numbers = t => (t.match(/-?\d+(\.\d+)?/g) || []).map(Number);

const TASKS = [
{ id: 'blink', lesson: 'blink', title: 'Bicycle tail light', level: 'Easy', out: [2],
  story: 'Make a tail light blink so cars can see you.',
  need: ['LED on GPIO 2', '1 second on, 1 second off, again and again'],
  hint: 'pinMode goes in setup(). In loop() you need 4 lines: on, wait, off, wait.',
  test: blinkTest(1000, 1000),
  answer: `#define LED 2

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(1000);
}` },
{ id: 'lighthouse', lesson: 'blink', title: 'Lighthouse', level: 'Easy', out: [2],
  story: 'A lighthouse shines for a long time and goes dark for a moment.',
  need: ['LED on GPIO 2', '2 seconds on, half a second off'],
  hint: 'Half a second is delay(500).',
  test: blinkTest(2000, 500),
  answer: `#define LED 2

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(2000);
  digitalWrite(LED, LOW);
  delay(500);
}` },
{ id: 'doorbell', lesson: 'button', title: 'Doorbell light', level: 'Exam must', out: [2],
  story: 'The light is on only while a visitor presses the button.',
  need: ['Button from GPIO 15 to GND', 'LED on GPIO 2'],
  hint: 'Use INPUT_PULLUP. Pressed reads LOW.',
  test: run => {
    const r = run({ press: { 15: [[2000, 4000], [6000, 8000]] } }, 9500);
    return [[!r.on(2, 1900) && !r.on(2, 5900), 'Not pressed: light OFF'], [r.on(2, 3900) && r.on(2, 7900), 'Pressed: light ON'], [!r.on(2, 9400), 'Button released: light OFF again']];
  },
  answer: `#define BUTTON 15
#define LED 2

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}` },
{ id: 'locker', lesson: 'twobtn', title: 'Two-key locker', level: 'Exam must', out: [2],
  story: 'The locker light comes on only when both keys are turned together.',
  need: ['Buttons on GPIO 15 and GPIO 13, both to GND', 'LED on GPIO 2', 'When both are pressed, print: both buttons pressed'],
  hint: 'Join the two checks with &&. Start Serial in setup().',
  test: run => {
    const r = run({ press: { 15: [[2000, 4000], [8000, 10000]], 13: [[5000, 7000], [8000, 10000]] } }, 11500);
    return [[!r.on(2, 3900) && !r.on(2, 6900), 'Only one key: light OFF'], [r.on(2, 9900), 'Both keys: light ON'], [!r.on(2, 11400), 'Keys released: light OFF'],
      [/both buttons pressed/.test(r.text(8000, 10500)) && !/both buttons pressed/.test(r.text(0, 7900)), 'Prints "both buttons pressed" only for both']];
  },
  answer: `#define B1 15
#define B2 13
#define LED 2

void setup() {
  Serial.begin(115200);
  pinMode(B1, INPUT_PULLUP);
  pinMode(B2, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(B1) == LOW && digitalRead(B2) == LOW) {
    Serial.println("both buttons pressed");
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
  delay(100);
}` },
{ id: 'setreset', lesson: 'twobtn', title: 'Projector: set and reset', level: 'Exam must', out: [2],
  story: 'One button turns the projector on. Another turns it off. It remembers.',
  need: ['Set button on GPIO 15', 'Reset button on GPIO 13', 'LED on GPIO 2'],
  hint: 'Two separate if lines. No else, so the light keeps its state.',
  test: run => {
    const r = run({ press: { 15: [[1000, 2000]], 13: [[4000, 5000]] } }, 7000);
    return [[!r.on(2, 900), 'Starts OFF'], [r.on(2, 1900), 'Set: light ON'], [r.on(2, 3900), 'Set released: light stays ON'], [!r.on(2, 4900) && !r.on(2, 6900), 'Reset: light OFF and stays OFF']];
  },
  answer: `#define SET_BTN 15
#define RESET_BTN 13
#define LED 2

void setup() {
  pinMode(SET_BTN, INPUT_PULLUP);
  pinMode(RESET_BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(SET_BTN) == LOW) digitalWrite(LED, HIGH);
  if (digitalRead(RESET_BTN) == LOW) digitalWrite(LED, LOW);
}` },
{ id: 'toggle', lesson: 'toggle', title: 'Clicky pen lamp', level: 'Exam must', out: [2],
  story: 'Click once for on. Click again for off.',
  need: ['One button on GPIO 15', 'LED on GPIO 2', 'Holding the button counts as one click'],
  hint: 'Keep two memory boxes above setup(): ledState and lastButton.',
  test: run => {
    const r = run({ press: { 15: [[1000, 1717], [3000, 4933], [6000, 6451]] } }, 8000);
    return [[!r.on(2, 900), 'Starts OFF'], [r.on(2, 2900), 'Click 1: ON'], [!r.on(2, 5900), 'Click 2, held long: OFF'], [r.on(2, 7900), 'Click 3: ON'],
      [stretches(r, 2).on.length + stretches(r, 2).off.length <= 3, 'No flicker while the button is held']];
  },
  answer: `#define BUTTON 15
#define LED 2

bool ledState = LOW;
bool lastButton = HIGH;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool now = digitalRead(BUTTON);
  if (lastButton == HIGH && now == LOW) {
    ledState = !ledState;
    digitalWrite(LED, ledState);
  }
  lastButton = now;
  delay(50);
}` },
{ id: 'voltage', lesson: 'adc', title: 'Battery meter', level: 'Exam must', out: [2],
  story: 'Show the knob reading and its voltage on the Serial Monitor.',
  need: ['Potentiometer on GPIO 34', 'Print the raw value (0 to 4095)', 'Print the voltage (0 to 3.3)'],
  hint: 'voltage = value * 3.3 / 4095.0, kept in a float.',
  test: (run, code) => {
    const has = (v, volt) => { const n = numbers(run({ analog: { 34: () => v } }, 3000).text()); return [n.includes(v), n.some(x => near(x, volt, 0.02))] };
    const a = has(2048, 1.65), b = has(1241, 1.0);
    const cut = /\bint\s+(\w+)\s*=\s*analogRead/.exec(code), early = cut && new RegExp(`\\b${cut[1]}\\s*/\\s*4095(?![\\d.])`).test(code);
    return [[a[0] && b[0], 'Prints the raw value'], [a[1] && b[1] && !early, early ? 'Whole number / 4095 gives 0. Write value * 3.3 / 4095.0' : 'Prints the right voltage']];
  },
  answer: `#define POT 34

void setup() {
  Serial.begin(115200);
}

void loop() {
  int value = analogRead(POT);
  float voltage = value * 3.3 / 4095.0;
  Serial.print("ADC: ");
  Serial.print(value);
  Serial.print("  Voltage: ");
  Serial.println(voltage);
  delay(500);
}` },
{ id: 'fade', lesson: 'pwm', title: 'Breathing light', level: 'Medium', out: [2],
  story: 'A sleeping laptop light slowly gets bright, then slowly gets dim.',
  need: ['LED on GPIO 2', 'Go smoothly from 0 up to 255', 'Then smoothly back down to 0'],
  hint: 'Two for loops: one with b++, one with b--. Put analogWrite and a small delay inside.',
  test: run => {
    const w = run({}, 30000).writes(2), v = w.map(x => x[1]);
    const top = v.indexOf(255), slow = w.every((x, i) => !i || x[1] === w[i - 1][1] || x[0] - w[i - 1][0] >= 0.9);
    return [[v.length > 20 && top > 0, 'Reaches full brightness (255)'], [top > 0 && v.indexOf(0, top) > 0, 'Comes back down to 0'],
      [v.length > 20 && v.every((x, i) => !i || Math.abs(x - v[i - 1]) <= 15) && slow, 'Changes in small steps with a delay']];
  },
  answer: `#define LED 2

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int b = 0; b <= 255; b++) {
    analogWrite(LED, b);
    delay(10);
  }
  for (int b = 255; b >= 0; b--) {
    analogWrite(LED, b);
    delay(10);
  }
}` },
{ id: 'dimmer', lesson: 'potpwm', title: 'Knob dimmer', level: 'Exam must', out: [2],
  story: 'Turn the knob and the light follows, like a fan regulator.',
  need: ['Potentiometer on GPIO 34', 'LED on GPIO 2', 'Knob low = dark, knob high = full'],
  hint: 'Read, then map(value, 0, 4095, 0, 255), then analogWrite.',
  test: run => {
    const r = run({ analog: { 34: t => t < 2000 ? 0 : t < 4000 ? 2048 : 4095 } }, 6000);
    return [[r.writes(2).length > 0 && r.at(2, 1900) === 0, 'Knob at zero: dark'], [near(r.at(2, 3900), 127, 4), 'Knob in the middle: half bright'], [r.at(2, 5900) >= 252, 'Knob at full: full bright']];
  },
  answer: `#define POT 34
#define LED 2

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  int value = analogRead(POT);
  int brightness = map(value, 0, 4095, 0, 255);
  analogWrite(LED, brightness);
  delay(20);
}` },
{ id: 'tank', lesson: 'ranges', title: 'Water tank lights', level: 'Medium', out: [25, 26, 27],
  story: 'Low, medium and full each have their own light.',
  need: ['Potentiometer on GPIO 34', 'LEDs on GPIO 25 (low), 26 (medium), 27 (full)', 'Three equal ranges. Only one light on at a time'],
  hint: '4095 / 3 = 1365. The middle check needs &&.',
  test: run => {
    const r = run({ analog: { 34: t => t < 2000 ? 500 : t < 4000 ? 2000 : 3500 } }, 6000);
    const only = (t, p) => [25, 26, 27].every(x => r.on(x, t) === (x === p));
    return [[only(1900, 25), 'Low: only GPIO 25'], [only(3900, 26), 'Medium: only GPIO 26'], [only(5900, 27), 'Full: only GPIO 27']];
  },
  answer: `#define POT 34
#define LED1 25
#define LED2 26
#define LED3 27

void setup() {
  pinMode(LED1, OUTPUT);
  pinMode(LED2, OUTPUT);
  pinMode(LED3, OUTPUT);
}

void loop() {
  int v = analogRead(POT);
  digitalWrite(LED1, v <= 1365);
  digitalWrite(LED2, v > 1365 && v <= 2730);
  digitalWrite(LED3, v > 2730);
  delay(50);
}` },
{ id: 'distance', lesson: 'ultracode', title: 'Distance meter', level: 'Exam must', out: [2],
  story: 'Measure how far the wall is and print it in cm.',
  need: ['HC-SR04: TRIG on GPIO 5, ECHO on GPIO 18', 'Print the distance in cm'],
  hint: 'Clean (LOW), shout (HIGH 10 µs), listen (pulseIn), calculate (/ 58.0).',
  test: run => {
    const ok = cm => numbers(run({ cm: () => cm }, 3000).text()).some(x => near(x, cm, 1));
    return [[ok(10), 'Wall at 10 cm'], [ok(87), 'Wall at 87 cm']];
  },
  answer: `#define TRIG 5
#define ECHO 18

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long duration = pulseIn(ECHO, HIGH, 30000);
  float distance = duration / 58.0;
  Serial.print("Distance: ");
  Serial.println(distance);
  delay(500);
}` },
{ id: 'parking', lesson: 'ultracode', title: 'Parking alarm', level: 'Exam must', out: [2],
  story: 'The light warns you when the wall is closer than 15 cm.',
  need: ['TRIG on GPIO 5, ECHO on GPIO 18', 'LED on GPIO 2 is on below 15 cm', 'No echo (0) must not turn it on'],
  hint: 'Check d > 0 && d < 15.',
  test: run => {
    const r = run({ cm: t => t < 2000 ? 40 : t < 4000 ? 8 : 0 }, 6000);
    return [[!r.on(2, 1900), 'Wall at 40 cm: OFF'], [r.on(2, 3900), 'Wall at 8 cm: ON'], [!r.on(2, 5900), 'No echo: OFF']];
  },
  answer: `#define TRIG 5
#define ECHO 18
#define LED 2

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  float d = pulseIn(ECHO, HIGH, 30000) / 58.0;
  if (d > 0 && d < 15) {
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
  delay(100);
}` },
{ id: 'robot', lesson: 'joy', title: 'Robot directions', level: 'Medium', out: [2],
  story: 'Print which way the joystick is pushed.',
  need: ['VRx on GPIO 34, VRy on GPIO 35', 'X below 1000: Left. X above 3000: Right', 'Y below 1000: Up. Y above 3000: Down'],
  hint: 'Use if, then else if for each direction.',
  test: run => {
    const says = (x, y) => run({ analog: { 34: () => x, 35: () => y }, press: { 32: [] } }, 1500).text().toLowerCase();
    const only = (x, y, w) => { const t = says(x, y); return ['left', 'right', 'up', 'down'].every(k => t.includes(k) === (k === w)) };
    return [[only(200, 2048, 'left'), 'Left'], [only(3900, 2048, 'right'), 'Right'], [only(2048, 200, 'up'), 'Up'], [only(2048, 3900, 'down'), 'Down'], [only(2048, 2048, ''), 'Middle prints no direction']];
  },
  answer: `#define VRX 34
#define VRY 35

void setup() {
  Serial.begin(115200);
}

void loop() {
  int x = analogRead(VRX);
  int y = analogRead(VRY);
  if (x < 1000) Serial.println("Left");
  else if (x > 3000) Serial.println("Right");
  else if (y < 1000) Serial.println("Up");
  else if (y > 3000) Serial.println("Down");
  else Serial.println("Center");
  delay(200);
}` },
{ id: 'mock', lesson: 'mock', title: 'Mock exam: safe dimmer', level: 'Exam must', out: [2],
  story: 'A knob sets the brightness, but the light works only while the button is pressed.',
  need: ['Potentiometer on GPIO 34', 'Button from GPIO 15 to GND', 'LED on GPIO 2'],
  hint: 'Pressed: analogWrite the mapped value. Else: analogWrite 0.',
  test: run => {
    const r = run({ press: { 15: [[2000, 6000]] }, analog: { 34: t => t < 4000 ? 4095 : 2048 } }, 8000);
    return [[r.at(2, 1900) === 0, 'Not pressed: dark'], [r.at(2, 3900) >= 252, 'Pressed, knob full: full bright'], [near(r.at(2, 5900), 127, 4), 'Pressed, knob middle: half bright'], [r.at(2, 7900) === 0, 'Released: dark']];
  },
  answer: `#define POT 34
#define BUTTON 15
#define LED 2

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {
    analogWrite(LED, map(analogRead(POT), 0, 4095, 0, 255));
  } else {
    analogWrite(LED, 0);
  }
  delay(20);
}` },
];
if (typeof module !== 'undefined') module.exports = { SCENARIOS, TASKS, EMPTY };
