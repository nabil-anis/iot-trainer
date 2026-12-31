const R = String.raw;
/* quiz item: [question, [RIGHT answer, wrong, wrong], why] ; options are shuffled on screen */
const LESSONS = [
{id:'esp32', group:'Basics', title:'Meet the ESP32', tags:['Concept'],
 story:'You are building a smart room. Something has to think: "Is the switch pressed? Should the lamp turn on?" That thinker is the <b>ESP32</b>.',
 body:`<p>The ESP32 is a tiny computer on a small board. It is called a <b>microcontroller</b>: a small computer that controls things.</p>
 <table><tr><th>Word</th><th>Think of it as</th><th>Meaning</th></tr>
 <tr><td><b>Pin</b></td><td>A hand</td><td>A metal leg with a number. The brain feels or does things through it.</td></tr>
 <tr><td><b>GPIO</b></td><td>A hand you can program</td><td>General Purpose Input/Output</td></tr>
 <tr><td><b>Input</b></td><td>Your ears</td><td>Information comes in (button, sensor)</td></tr>
 <tr><td><b>Output</b></td><td>Your mouth</td><td>Action goes out (LED)</td></tr>
 <tr><td><b>3V3</b></td><td>The tap</td><td>Gives 3.3 volts of power</td></tr>
 <tr><td><b>GND</b></td><td>The drain</td><td>Ground, 0 volts. Electricity returns here.</td></tr></table>
 <p><b>Golden rule:</b> a circuit must be a full loop. Power leaves a pin, goes through the part, and returns to GND.</p>`,
 exam:'ESP32 is a microcontroller with GPIO pins and built-in WiFi. It reads inputs, processes them and controls outputs.',
 quiz:[['In a smart room, which one is an INPUT?',['A push button','An LED','A buzzer'],'A button sends information into the ESP32.'],
  ['What is GND?',['The 0 volt return path','The 5 volt supply','A sensor'],'Every circuit returns to ground.'],
  ['An LED is wired to a pin but not to GND. What happens?',['It stays off','It glows brighter','It blinks'],'The loop is not complete, so no current flows.']]},

{id:'signals', group:'Basics', title:'Digital and analog', tags:['Concept'],
 story:'A room light switch is only ON or OFF. A fan regulator can sit anywhere between slow and fast. The first is <b>digital</b>, the second is <b>analog</b>.',
 body:`<table><tr><th></th><th>Digital</th><th>Analog</th></tr>
 <tr><td>Values</td><td>Only HIGH (3.3 V) or LOW (0 V)</td><td>Any value from 0 V to 3.3 V</td></tr>
 <tr><td>Examples</td><td>Button, LED on/off</td><td>Potentiometer, joystick stick</td></tr>
 <tr><td>Read with</td><td><code>digitalRead(pin)</code></td><td><code>analogRead(pin)</code></td></tr>
 <tr><td>Write with</td><td><code>digitalWrite(pin, HIGH)</code></td><td><code>analogWrite(pin, 0-255)</code> (this is PWM)</td></tr></table>`,
 exam:'A digital signal has two levels (HIGH/LOW). An analog signal can take any value in a range.',
 quiz:[['A volume knob gives which kind of signal?',['Analog','Digital','No signal'],'It can stop at any position.'],
  ['Which function checks a button?',['digitalRead()','analogWrite()','delay()'],'A button has two states.'],
  ['HIGH on the ESP32 means about...',['3.3 V','0 V','220 V'],'ESP32 logic is 3.3 V.']]},

{id:'program', group:'Basics', title:'setup() and loop()', tags:['Code'],
 story:'In the morning you pack your bag <b>once</b>. During the day you breathe <b>again and again</b>. A program works the same way.',
 body:`<p><code>setup()</code> runs one time. <code>loop()</code> repeats forever.</p>`,
 code:[['The shape of every program',R`void setup() {
  pinMode(2, OUTPUT);       // runs ONCE: give pin 2 its job
  Serial.begin(115200);     // runs ONCE: open the message window
}

void loop() {
  Serial.println("Hello");  // runs AGAIN and AGAIN
  delay(1000);
}`]],
 body2:`<p><b>Punctuation that loses marks:</b> every instruction ends with <code>;</code>. Every <code>{</code> needs a <code>}</code>. Capital letters matter: <code>pinMode</code>, not <code>pinmode</code>.</p>`,
 quiz:[['Where does pinMode() normally go?',['setup()','loop()','Outside both'],'A pin needs its job only once.'],
  ['How many times does loop() run?',['Again and again while powered','Once','Twice'],'It repeats forever.'],
  ['Which line is written correctly?',['pinMode(2, OUTPUT);','pinmode(2, output)','PinMode 2 OUTPUT;'],'Exact capitals, brackets and a semicolon.']]},

{id:'blink', group:'Basics', title:'Blink: your first output', tags:['Code','Schematic'],
 story:'A bicycle tail light blinks so cars can see you. Switch on, wait, switch off, wait.',
 fig:[['led','LED on GPIO 2 with a 220 Ω resistor']],
 wires:['GPIO 2 to 220 Ω resistor','Resistor to LED long leg (+)','LED short leg (−) to GND'],
 code:[['Blink every second',R`#define LED 2            // nickname: LED means pin 2

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);  // on
  delay(1000);              // 1000 ms = 1 second
  digitalWrite(LED, LOW);   // off
  delay(1000);
}`]],
 body2:`<p>The resistor is like a narrow pipe. It limits the current so the LED does not burn.</p>`,
 try:['Make the light ON for 2 seconds and OFF for half a second.',R`digitalWrite(LED, HIGH);
delay(2000);
digitalWrite(LED, LOW);
delay(500);`],
 quiz:[['delay(500) waits...',['Half a second','5 seconds','500 seconds'],'1000 ms is 1 second.'],
  ['Why is there a resistor with the LED?',['To limit current','To make it blink','To store code'],'Too much current damages the LED.'],
  ['You remove the second delay. What do you see?',['The LED looks almost always on','The LED blinks slower','The LED never turns on'],'It switches off and on again too fast to notice.']]},

{id:'words', group:'Basics', title:'Code words you need', tags:['Code'],
 story:'"<b>If</b> it is raining, take an umbrella, <b>else</b> wear a cap." Code makes decisions in the same way.',
 body:`<table><tr><th>Code</th><th>Meaning</th></tr>
 <tr><td><code>int x = 5;</code></td><td>A box named x holding a whole number</td></tr>
 <tr><td><code>float d = 2.5;</code></td><td>A box for a decimal number</td></tr>
 <tr><td><code>bool on = true;</code></td><td>A box for yes or no</td></tr>
 <tr><td><code>=</code></td><td>Put a value in the box</td></tr>
 <tr><td><code>==</code></td><td>Ask "are they equal?"</td></tr>
 <tr><td><code>&amp;&amp;</code> / <code>||</code> / <code>!</code></td><td>AND / OR / NOT (opposite)</td></tr>
 <tr><td><code>#define LED 2</code></td><td>Give pin 2 a nickname (no semicolon)</td></tr></table>`,
 code:[['if / else and for',R`int marks = 70;

void setup() {
  Serial.begin(115200);

  if (marks >= 50) {
    Serial.println("Pass");
  } else {
    Serial.println("Fail");
  }

  for (int i = 1; i <= 3; i++) {   // count 1, 2, 3
    Serial.println(i);
  }
}

void loop() {
}`]],
 quiz:[['Which one COMPARES two values?',['==','=','&&'],'A single = stores a value.'],
  ['for (int i = 1; i <= 3; i++) runs how many times?',['3','2','4'],'i is 1, 2 and 3.'],
  ['!HIGH is...',['LOW','HIGH','3'],'! means the opposite.']]},

{id:'schem', group:'Basics', title:'How to draw a schematic', tags:['Schematic'],
 story:'A schematic is a map of your circuit. Like a metro map, it shows <b>what connects to what</b>, not how things look.',
 fig:[['symbols','The symbols you need']],
 body:`<ol><li>Draw a box and write <b>ESP32</b>.</li><li>Write the GPIO numbers you use inside the box.</li><li>Draw each part with its symbol.</li><li>Join them with straight lines. A <b>dot</b> means two wires are joined.</li><li>End every path at <b>GND</b>, and label power as <b>3V3</b> or <b>5V</b>.</li><li>Write the values: 220 Ω, 10 kΩ.</li></ol>
 <p><b>Check:</b> the pin numbers in your drawing must match the pin numbers in your code.</p>`,
 quiz:[['What does a dot on two crossing wires mean?',['They are connected','They are broken','They carry 5 V'],'No dot means they only cross.'],
  ['Your code uses GPIO 15 but the drawing says GPIO 4. Is that fine?',['No, they must match','Yes','Only in Part 1'],'The drawing and code describe one circuit.'],
  ['Every LED in the drawing needs...',['A series resistor','A button','A sensor'],'It limits current.']]},

{id:'button', group:'Push button', title:'Button and LED', tags:['Code','Schematic','Must'],
 story:'A doorbell: <b>while</b> a visitor presses it, it rings. When they let go, it stops.',
 fig:[['button','Button on GPIO 15, LED on GPIO 2']],
 wires:['GPIO 15 to one side of the button','Other side of the button to GND','GPIO 2 to 220 Ω to LED to GND'],
 body:`<p><code>INPUT_PULLUP</code> gently holds the pin HIGH inside the chip. Pressing the button connects the pin to GND.</p><table><tr><th>Button</th><th>digitalRead()</th></tr><tr><td>Not pressed</td><td>HIGH</td></tr><tr><td>Pressed</td><td><b>LOW</b></td></tr></table>`,
 code:[['LED on while pressed',R`#define BUTTON 15
#define LED 2

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {   // pressed
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}`]],
 try:['A fridge lamp: the LED is ON normally and turns OFF while the button is pressed. Which lines change?',R`if (digitalRead(BUTTON) == LOW) {
  digitalWrite(LED, LOW);
} else {
  digitalWrite(LED, HIGH);
}`],
 quiz:[['With INPUT_PULLUP, a pressed button reads...',['LOW','HIGH','255'],'Pressing joins the pin to GND.'],
  ['Why not use plain INPUT with no resistor?',['The pin floats and reads random values','The LED burns','The code will not upload'],'Something must hold the pin at a known level.'],
  ['Which function turns the LED on?',['digitalWrite(2, HIGH)','digitalRead(2)','pinMode(2, HIGH)'],'Writing HIGH gives power.']]},

{id:'twobtn', group:'Push button', title:'Two buttons: AND, set, reset', tags:['Code','Schematic','Must'],
 story:'A locker needs <b>two keys together</b>. A classroom projector has one button for ON and another for OFF.',
 fig:[['twobtn','Buttons on GPIO 15 and 13']],
 wires:['GPIO 15 to Button 1 to GND','GPIO 13 to Button 2 to GND','GPIO 2 to 220 Ω to LED to GND'],
 code:[['Both pressed (Activity 2)',R`#define B1 15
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
}`],['Set and Reset (RS flip-flop, Activity 1)',R`#define SET_BTN 15
#define RESET_BTN 13
#define LED 2

void setup() {
  pinMode(SET_BTN, INPUT_PULLUP);
  pinMode(RESET_BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(SET_BTN) == LOW)   digitalWrite(LED, HIGH);
  if (digitalRead(RESET_BTN) == LOW) digitalWrite(LED, LOW);
}`]],
 body2:`<p>In Set/Reset the LED <b>remembers</b>: when nothing is pressed, it keeps its last state.</p>`,
 quiz:[['Only one of two buttons is pressed in the && program. The LED is...',['OFF','ON','Blinking'],'AND needs both.'],
  ['Which symbol means OR?',['||','&&','!'],'With OR, either button is enough.'],
  ['Set was pressed and released. The flip-flop LED is...',['Still ON','OFF','Random'],'Nothing told it to turn off.']]},

{id:'toggle', group:'Push button', title:'Toggle: one button on and off', tags:['Code','Must'],
 story:'A clicky pen: click and the tip comes out, click again and it goes in.',
 body:`<p>The brain needs two memory boxes: is the light on, and was the button pressed a moment ago. Act only at the <b>moment</b> of pressing (HIGH changes to LOW).</p><p><b>Bounce:</b> a button contact shakes and can look like many clicks. A short delay ignores the shaking.</p>`,
 code:[['Toggle (Activity 2)',R`#define BUTTON 15
#define LED 2

bool ledState = LOW;      // is the light on?
bool lastButton = HIGH;   // button a moment ago

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool now = digitalRead(BUTTON);
  if (lastButton == HIGH && now == LOW) {   // new click
    ledState = !ledState;
    digitalWrite(LED, ledState);
  }
  lastButton = now;
  delay(50);
}`]],
 quiz:[['Light is off. You click 3 times. Now it is...',['ON','OFF','Half bright'],'On, off, on.'],
  ['Why remember lastButton?',['To count one press only once','To dim the LED','To save power'],'Holding the button should not flip it again and again.'],
  ['What is bounce?',['A contact shaking when pressed','A blinking LED','A WiFi error'],'The delay hides it.']]},

{id:'adc', group:'ADC and PWM', title:'ADC: voltage to number', tags:['Concept','Code','Must'],
 story:'A thermometer scale turns "how hot" into a number. The <b>ADC</b> turns "how much voltage" into a number.',
 body:`<ul><li>ADC means <b>Analog to Digital Converter</b>.</li><li>ESP32 ADC is <b>12-bit</b>: 2¹² = 4096 steps, so values are <b>0 to 4095</b>.</li><li>0 V gives 0. 3.3 V gives 4095. Half (1.65 V) gives about 2048.</li><li>voltage = value × 3.3 / 4095 (approximate on a real board)</li><li><b>Resolution</b> = number of bits. More bits, finer steps.</li><li>Use pins <b>32 to 39</b> (ADC1). ADC2 pins do not work with analogRead while WiFi is on.</li></ul>`,
 code:[['Read and show voltage',R`#define POT 34

void setup() {
  Serial.begin(115200);
}

void loop() {
  int value = analogRead(POT);              // 0 to 4095
  float voltage = value * 3.3 / 4095.0;
  Serial.print("ADC: ");
  Serial.print(value);
  Serial.print("  Voltage: ");
  Serial.println(voltage);
  delay(500);
}`]],
 exam:'ADC converts an analog voltage into a digital number. The ESP32 ADC is 12-bit, giving 0 to 4095 for 0 to 3.3 V.',
 quiz:[['A 12-bit ADC has how many levels?',['4096','256','1024'],'2 to the power 12.'],
  ['A reading of about 2048 means roughly...',['1.65 V','3.3 V','0 V'],'It is halfway.'],
  ['Value 1241 is about...',['1.0 V','2.0 V','3.0 V'],'1241 × 3.3 / 4095 = 1.0.']]},

{id:'pwm', group:'ADC and PWM', title:'PWM: fake dimming', tags:['Concept','Code'],
 story:'Flick a room light on and off very, very fast. If it is on longer than off, the room looks bright. That is <b>PWM</b>.',
 body:`<ul><li>PWM means <b>Pulse Width Modulation</b>.</li><li><b>Duty cycle</b> = percentage of time the signal is HIGH.</li><li><b>Frequency</b> = number of on-off cycles per second.</li><li><code>analogWrite(pin, value)</code> uses 0 to 255 by default.</li></ul>
 <table><tr><th>Value</th><th>Duty cycle</th><th>LED</th></tr><tr><td>0</td><td>0%</td><td>Off</td></tr><tr><td>64</td><td>about 25%</td><td>Dim</td></tr><tr><td>127</td><td>about 50%</td><td>Medium</td></tr><tr><td>255</td><td>100%</td><td>Full</td></tr></table>
 <table><tr><th></th><th>ADC</th><th>PWM</th></tr><tr><td>Direction</td><td>Input</td><td>Output</td></tr><tr><td>Job</td><td>Voltage to number</td><td>Number to fast pulses</td></tr><tr><td>Range</td><td>0 to 4095</td><td>0 to 255</td></tr></table>`,
 fig:[['led','Same circuit as blink']],
 code:[['Fade in and out (Activity 2)',R`#define LED 2

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int b = 0; b <= 255; b++) {   // brighter
    analogWrite(LED, b);
    delay(10);
  }
  for (int b = 255; b >= 0; b--) {   // dimmer
    analogWrite(LED, b);
    delay(10);
  }
}`]],
 exam:'PWM switches a digital output on and off rapidly. The duty cycle sets the average power, used for LED dimming and motor speed.',
 quiz:[['About 25% brightness needs analogWrite value...',['64','25','200'],'A quarter of 255.'],
  ['Duty cycle is...',['The share of time the signal is HIGH','The number of pins','The supply voltage'],'It is a percentage of one cycle.'],
  ['PWM is used for...',['Output','Input','Measuring voltage'],'It drives things.']]},

{id:'potpwm', group:'ADC and PWM', title:'Potentiometer controls brightness', tags:['Code','Schematic','Must'],
 story:'A fan regulator or a music volume knob: turn it, and the strength changes.',
 fig:[['pot','Potentiometer on GPIO 34, LED on GPIO 2']],
 wires:['Pot end pin 1 to 3V3','Pot end pin 2 to GND','Pot middle pin (wiper) to GPIO 34','GPIO 2 to 220 Ω to LED to GND'],
 body:`<p>Read the knob (0 to 4095), shrink it to 0 to 255, then write it to the LED. <code>map()</code> does the shrinking.</p>`,
 code:[['Knob to brightness',R`#define POT 34
#define LED 2

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
}

void loop() {
  int value = analogRead(POT);                     // 0 to 4095
  int brightness = map(value, 0, 4095, 0, 255);    // 0 to 255
  analogWrite(LED, brightness);
  Serial.println(value);
  delay(20);
}`]],
 try:['Reverse it: turning the knob up makes the LED dimmer. Change one line.',R`int brightness = map(value, 0, 4095, 255, 0);`],
 quiz:[['Why do we use map()?',['ADC gives 0-4095 but PWM takes 0-255','To read the button','To connect WiFi'],'The two ranges differ.'],
  ['The middle pin of the pot goes to...',['An analog input pin','GND','5 V'],'It carries the changing voltage.'],
  ['Knob at halfway. Brightness value is about...',['127','2048','255'],'Half of 255.']]},

{id:'ranges', group:'ADC and PWM', title:'Three ranges, three LEDs', tags:['Code','Schematic'],
 story:'A water tank indicator: low, medium, full. Each level has its own light.',
 fig:[['leds3','Three LEDs on GPIO 25, 26, 27 (potentiometer stays on GPIO 34)']],
 code:[['Activity 3',R`#define POT 34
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
  digitalWrite(LED1, v <= 1365);                // low
  digitalWrite(LED2, v > 1365 && v <= 2730);    // medium
  digitalWrite(LED3, v > 2730);                 // high
  delay(50);
}`]],
 body2:`<p><code>v &lt;= 1365</code> is a yes/no question. Yes counts as HIGH, no counts as LOW. 4095 ÷ 3 = 1365.</p>`,
 quiz:[['The reading is 3000. Which LED is on?',['LED3','LED1','LED2'],'3000 is above 2730.'],
  ['The reading is 2000. Which LED is on?',['LED2','LED1','LED3'],'It is in the middle range.'],
  ['Why 1365?',['It is one third of 4095','It is the pin number','It is the voltage'],'Three equal parts.']]},

{id:'ultra', group:'Ultrasonic', title:'Ultrasonic: how it works', tags:['Concept','Schematic','Must'],
 story:'Shout in a big hall and you hear an echo. A far wall gives a late echo. A bat uses this to measure distance, and so does the <b>HC-SR04</b>.',
 fig:[['ultra','HC-SR04 with voltage divider']],
 wires:['VCC to 5V / VIN','GND to GND','TRIG to GPIO 5','ECHO to R1, then R1 to GPIO 18','GPIO 18 to R2, then R2 to GND'],
 body:`<ul><li><b>TRIG</b> (output): send a 10 µs HIGH pulse to "shout".</li><li><b>ECHO</b> (input): stays HIGH as long as the sound takes to go and come back.</li><li><b>distance in cm = time in µs / 58</b></li><li>Why 58: sound moves about 0.0343 cm per µs, and it travels there <b>and back</b>.</li></ul>
 <p><b>Voltage divider:</b> ECHO gives 5 V, but an ESP32 pin takes 3.3 V. Two resistors share the voltage.</p><p><code>Vout = Vin × R2 / (R1 + R2)</code><br>4.7 kΩ and 10 kΩ: 5 × 10 / 14.7 = 3.40 V<br>10 kΩ and 20 kΩ: 5 × 20 / 30 = 3.33 V</p>`,
 exam:'The HC-SR04 sends a 40 kHz sound burst and measures the echo time. Distance (cm) = time (µs) / 58.',
 quiz:[['The echo time is 580 µs. The distance is...',['10 cm','58 cm','5 cm'],'580 / 58.'],
  ['Why is there a voltage divider on ECHO?',['ECHO is 5 V and the pin takes 3.3 V','To make sound louder','To save code'],'It protects the ESP32.'],
  ['TRIG is...',['An ESP32 output','An ESP32 input','Ground'],'The ESP32 starts the measurement.']]},

{id:'ultracode', group:'Ultrasonic', title:'Ultrasonic: code and zones', tags:['Code','Must'],
 story:'A car parking sensor: it warns you more as the wall gets closer.',
 body:`<p>Learn these 4 moves: <b>clean</b> (LOW), <b>shout</b> (HIGH 10 µs), <b>listen</b> (pulseIn), <b>calculate</b> (/58).</p>`,
 code:[["Measure distance (Sir's notes)",R`#define TRIG_PIN 5
#define ECHO_PIN 18

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

void loop() {
  digitalWrite(TRIG_PIN, LOW);        // clean
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);       // shout
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);   // listen
  float distance = duration / 58.0;                 // calculate

  Serial.print("Distance: ");
  Serial.print(distance);
  Serial.println(" cm");
  delay(500);
}`],['Three zones (Activity 4)',R`#define TRIG 5
#define ECHO 18
#define LED1 25
#define LED2 26
#define LED3 27

float readDistance() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  return pulseIn(ECHO, HIGH, 30000) / 58.0;
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED1, OUTPUT);
  pinMode(LED2, OUTPUT);
  pinMode(LED3, OUTPUT);
}

void loop() {
  float d = readDistance();
  digitalWrite(LED1, d > 0 && d <= 10);    // close
  digitalWrite(LED2, d > 10 && d <= 20);   // middle
  digitalWrite(LED3, d > 20);              // far
  delay(100);
}`],['Closer means dimmer (Activity 4)',R`#define TRIG 5
#define ECHO 18
#define LED 2

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duration = pulseIn(ECHO, HIGH, 30000);

  if (duration > 0) {
    int d = duration / 58;
    d = constrain(d, 2, 50);                 // keep inside 2..50
    analogWrite(LED, map(d, 2, 50, 0, 255));
  }
  delay(100);
}`]],
 body2:`<p><code>30000</code> is a timeout: stop waiting after 30 ms. If there is no echo, pulseIn() gives 0, so 0 must not count as "very close".</p>`,
 quiz:[['pulseIn() returns time in...',['Microseconds','Seconds','Centimetres'],'Divide by 58 to get cm.'],
  ['The object is 15 cm away in the three-zone program. Which LED?',['LED2','LED1','LED3'],'15 is between 10 and 20.'],
  ['What is 30000 in pulseIn()?',['A timeout in µs','The distance','The baud rate'],'It stops the program getting stuck.']]},

{id:'joy', group:'Sensors and I2C', title:'Joystick', tags:['Concept','Code','Schematic'],
 story:'A game controller stick: push it left, right, up or down, and click it.',
 fig:[['joy','Joystick wiring']],
 wires:['VCC to 3V3','GND to GND','VRx to GPIO 34','VRy to GPIO 35','SW to GPIO 32'],
 body:`<p>A joystick is <b>two potentiometers</b> (X and Y, analog) and <b>one button</b> (SW, digital). In the middle, X and Y read about 2048. Real values differ, so print them first. This is <b>calibration</b>.</p>`,
 code:[['Print direction (Activity 5)',R`#define VRX 34
#define VRY 35
#define SW 32

void setup() {
  Serial.begin(115200);
  pinMode(SW, INPUT_PULLUP);
}

void loop() {
  int x = analogRead(VRX);
  int y = analogRead(VRY);

  if (x < 1000)      Serial.println("Left");
  else if (x > 3000) Serial.println("Right");
  else if (y < 1000) Serial.println("Up");
  else if (y > 3000) Serial.println("Down");
  else               Serial.println("Center");

  if (digitalRead(SW) == LOW) Serial.println("Button pressed");
  delay(200);
}`]],
 exam:'A joystick has two analog outputs (X and Y potentiometers) and one digital push switch.',
 quiz:[['How many analog outputs does a joystick have?',['2','1','4'],'X and Y.'],
  ['Stick in the middle reads about...',['2048','0','4095'],'Halfway.'],
  ['Why INPUT_PULLUP on SW?',['It is a button','It is a sensor of heat','It makes X analog'],'The switch connects to GND when pressed.']]},

{id:'dht', group:'Sensors and I2C', title:'DHT11: temperature and humidity', tags:['Concept','Code','Schematic'],
 story:'A weather station in your room: "31 °C and sticky today."',
 fig:[['dht','DHT11 module wiring']],
 wires:['VCC to 3V3','DATA to GPIO 4','GND to GND'],
 body:`<ul><li>Digital sensor: temperature and humidity on <b>one data wire</b>.</li><li>About 0 to 50 °C (±2 °C) and 20 to 90% humidity (±5%).</li><li>Wait about 2 seconds between readings.</li><li>A bare 4-pin sensor needs a 10 kΩ pull-up on DATA.</li></ul>`,
 code:[['Read and print (Activity 3)',R`#include <DHT.h>

#define DHTPIN 4
DHT dht(DHTPIN, DHT11);

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  float h = dht.readHumidity();
  float t = dht.readTemperature();     // Celsius

  if (isnan(h) || isnan(t)) {          // read failed
    Serial.println("Sensor read failed");
  } else {
    Serial.print("Temp: "); Serial.print(t);
    Serial.print("  Humidity: "); Serial.println(h);
  }
  delay(2000);
}`]],
 exam:'DHT11 is a digital sensor that measures temperature and humidity and sends data on a single wire.',
 quiz:[['DHT11 measures...',['Temperature and humidity','Distance','Light'],'Two readings, one sensor.'],
  ['isnan(t) checks...',['If the reading failed','If it is hot','If WiFi is on'],'nan means "not a number".'],
  ['Which library do we include?',['DHT.h','Wire.h','WiFi.h'],'It talks to the sensor.']]},

{id:'i2c', group:'Sensors and I2C', title:'I2C protocol', tags:['Concept','Schematic'],
 story:'A teacher calls a roll number and only that student answers. Many students, one voice line. That is <b>I2C</b>.',
 fig:[['i2c','Two shared wires with pull-up resistors']],
 body:`<p class="note">Your class files have no I2C material. This lesson is from general knowledge.</p><table><tr><th>Word</th><th>Classroom picture</th><th>Meaning</th></tr><tr><td><b>Master</b></td><td>Teacher</td><td>Starts the talk and makes the clock (ESP32)</td></tr><tr><td><b>Slave</b></td><td>Student</td><td>Answers when called (sensor, display)</td></tr><tr><td><b>Address</b></td><td>Roll number</td><td>Each device has its own, usually 7-bit</td></tr><tr><td><b>SDA</b></td><td>The words</td><td>Serial Data, GPIO 21</td></tr><tr><td><b>SCL</b></td><td>The clapping beat</td><td>Serial Clock, GPIO 22</td></tr><tr><td><b>ACK</b></td><td>"Present!"</td><td>"I received it"</td></tr></table>
 <p><b>Order:</b> START, address + read/write, ACK, data, ACK, STOP.</p><p>It is <b>serial</b> (bit by bit), <b>synchronous</b> (uses a clock) and <b>half-duplex</b> (one direction at a time). Both lines need pull-up resistors.</p>`,
 code:[['I2C scanner: find device addresses',R`#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);                  // SDA, SCL
}

void loop() {
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) { // 0 = someone answered
      Serial.print("Device at 0x");
      Serial.println(address, HEX);
    }
  }
  delay(3000);
}`]],
 exam:'I2C is a serial, synchronous, two-wire protocol (SDA, SCL) in which a master talks to many slaves, each selected by its address.',
 quiz:[['How many signal wires does I2C use?',['2','1','4'],'SDA and SCL.'],
  ['How does the master choose one device?',['By its address','By the longest wire','By voltage'],'Like a roll number.'],
  ['SCL carries...',['The clock','The data','Power'],'SDA carries data.']]},

{id:'wifi1', group:'WiFi (4 parts)', title:'Part 1: connect to WiFi', tags:['Concept','Code'],
 story:'Your phone joins the home router by picking the network name and typing the password. The ESP32 does the same.',
 body:`<p class="note">Your files do not say what the professor's "4 parts" are. These four are a guess from Activities 7 and 8. Please confirm.</p><table><tr><th>Term</th><th>Meaning</th></tr><tr><td><b>SSID</b></td><td>Network name</td></tr><tr><td><b>Station (STA)</b></td><td>ESP32 joins a router</td></tr><tr><td><b>Access Point (AP)</b></td><td>ESP32 makes its own network</td></tr><tr><td><b>IP address</b></td><td>The device's address on the network</td></tr></table>`,
 code:[['Join a network',R`#include <WiFi.h>

const char* ssid = "YOUR_WIFI";
const char* password = "YOUR_PASSWORD";

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {   // wait until joined
    delay(500);
    Serial.print(".");
  }
  Serial.println(WiFi.localIP());
}

void loop() {
}`]],
 quiz:[['SSID is the...',['Network name','Password','IP address'],'It is what you pick from the list.'],
  ['In Station mode the ESP32...',['Joins a router','Creates a network','Turns WiFi off'],'Access Point creates one.'],
  ['WL_CONNECTED means...',['The connection succeeded','The LED is on','The password is wrong'],'The while loop waits for it.']]},

{id:'wifi2', group:'WiFi (4 parts)', title:'Part 2: web server', tags:['Code'],
 story:'The ESP32 becomes a tiny shop counter. A browser asks for a page, and the ESP32 hands it over.',
 code:[['Hello page (Activity 7)',R`#include <WiFi.h>
#include <WebServer.h>

const char* ssid = "YOUR_WIFI";
const char* password = "YOUR_PASSWORD";
WebServer server(80);                 // 80 = normal web port

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  Serial.println(WiFi.localIP());     // type this in a browser

  server.on("/", []() {
    server.send(200, "text/html", "<h1>Hello World!</h1>");
  });
  server.begin();
}

void loop() {
  server.handleClient();              // answer visitors
}`]],
 body2:`<p><code>"/"</code> is the home page. <code>200</code> means OK. <code>text/html</code> says the reply is a web page.</p>`,
 quiz:[['Which port is used for a normal web page?',['80','2','115200'],'HTTP uses port 80.'],
  ['server.handleClient() goes in...',['loop()','setup()','Outside'],'Visitors can come at any time.'],
  ['200 means...',['OK','Not found','200 volts'],'It is the success code.']]},

{id:'wifi3', group:'WiFi (4 parts)', title:'Part 3: ESP-NOW, one to one', tags:['Concept','Code'],
 story:'Two walkie-talkies talk directly. No phone tower needed. <b>ESP-NOW</b> lets two ESP32 boards do this with no router.',
 body:`<p>Each board has a <b>MAC address</b>, a fixed hardware ID. The sender needs the receiver's MAC. The <b>BOOT</b> button is GPIO 0. These programs use ESP32 board package 3.x.</p>`,
 code:[['Step A: find the receiver MAC',R`#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  delay(100);
  Serial.println(WiFi.macAddress());
}

void loop() {
}`],['Step B: sender',R`#include <WiFi.h>
#include <esp_now.h>

uint8_t receiver[] = {0x24, 0x6F, 0x28, 0x00, 0x00, 0x00};  // change this
const uint8_t BOARD_ID = 1;           // second sender uses 2

void setup() {
  pinMode(0, INPUT_PULLUP);
  WiFi.mode(WIFI_STA);
  esp_now_init();

  esp_now_peer_info_t peer = {};      // the board we talk to
  memcpy(peer.peer_addr, receiver, 6);
  esp_now_add_peer(&peer);
}

void loop() {
  if (digitalRead(0) == LOW) {
    esp_now_send(receiver, &BOARD_ID, 1);
    delay(300);
  }
}`],['Step C: receiver',R`#include <WiFi.h>
#include <esp_now.h>

volatile int blinks = 0;

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  blinks = data[0];                   // message arrived
}

void setup() {
  pinMode(2, OUTPUT);
  WiFi.mode(WIFI_STA);
  esp_now_init();
  esp_now_register_recv_cb(onReceive);
}

void loop() {
  int n = blinks;
  blinks = 0;
  for (int i = 0; i < n; i++) {
    digitalWrite(2, HIGH); delay(300);
    digitalWrite(2, LOW);  delay(300);
  }
}`]],
 exam:'ESP-NOW is a connectionless protocol that sends short messages directly between ESP boards using their MAC addresses, without a router.',
 quiz:[['ESP-NOW needs a router.',['False','True','Only at night'],'Boards talk directly.'],
  ['The sender finds the receiver by its...',['MAC address','Colour','SSID'],'A hardware ID.'],
  ['The BOOT button is on...',['GPIO 0','GPIO 34','GPIO 22'],'And it reads LOW when pressed.']]},

{id:'wifi4', group:'WiFi (4 parts)', title:'Part 4: ESP-NOW, many to one', tags:['Concept','Code'],
 story:'Two students ring one teacher. The teacher knows who rang by the number of rings.',
 body:`<p>Use the programs from Part 3 (Activity 8, question 2).</p><ol><li>Load the sender on two boards.</li><li>Set <code>BOARD_ID = 1</code> on the first and <code>BOARD_ID = 2</code> on the second.</li><li>Both use the same receiver MAC.</li><li>The receiver blinks once for board 1 and twice for board 2.</li></ol>`,
 quiz:[['What changes between the two senders?',['BOARD_ID','The receiver MAC','The receiver code'],'Each sender says who it is.'],
  ['The LED blinks twice. Who pressed?',['Board 2','Board 1','Both'],'The count equals the ID.'],
  ['This pattern is called...',['Many-to-one','One-to-many','Loopback'],'Two senders, one receiver.']]},

{id:'revise', group:'Exam practice', title:'Part 1 quick revision', tags:['Concept'],
 story:'Cover the answer, say it aloud, then open it.',
 cards:[['What is ADC?','It converts an analog voltage into a digital number (ESP32: 0 to 4095).'],['What is PWM?','Fast on-off switching where the duty cycle controls average power.'],['ADC vs PWM?','ADC is input, voltage to number. PWM is output, number to pulses.'],['What is I2C?','A two-wire serial protocol (SDA, SCL) with a master and addressed slaves.'],['Joystick outputs?','Two analog (X, Y) and one digital switch.'],['How does ultrasonic work?','It sends a sound burst and times the echo. cm = µs / 58.'],['What does DHT11 measure?','Temperature and humidity.'],['Station vs Access Point?','Station joins a network. Access Point creates one.'],['What is ESP-NOW?','Direct messages between ESP boards without a router.'],['Why INPUT_PULLUP?','So the pin does not float. Pressed reads LOW.']],
 quiz:[['Which pair is right?',['SDA data, SCL clock','SDA clock, SCL data','SDA power, SCL ground'],'D for data.'],
  ['Which one is an output technique?',['PWM','ADC','Sensing'],'PWM drives things.'],
  ['ESP32 analogRead range?',['0 to 4095','0 to 255','0 to 1023'],'12 bits.']]},

{id:'mock', group:'Exam practice', title:'Mock paper', tags:['Code','Schematic','Concept'],
 story:'Use paper and pen. No peeking. Open the answer only after you finish.',
 cards:[['Q1. Explain PWM and duty cycle. What value gives about 25% brightness?','PWM switches an output on and off very fast. Duty cycle is the share of each cycle spent HIGH. About 64 out of 255 gives 25%.'],['Q2. Explain I2C: wires, master, slave, address.','Two wires: SDA (data) and SCL (clock), with pull-ups. The master starts communication and gives the clock. Slaves answer. Each slave has an address.']],
 try:['Q3. A potentiometer controls LED brightness, and a button (GPIO 15) switches the system on only while pressed. Write the code and draw the schematic.',R`#define POT 34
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
}

// Schematic: pot ends to 3V3 and GND, middle to GPIO 34.
// Button: GPIO 15 to GND. LED: GPIO 2, 220 ohm, LED, GND.`],
 try2:['Q4. Turn an LED on when an object is closer than 15 cm. Write the code and draw the schematic.',R`#define TRIG 5
#define ECHO 18
#define LED 2

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  float d = pulseIn(ECHO, HIGH, 30000) / 58.0;
  digitalWrite(LED, d > 0 && d < 15);
  delay(100);
}

// Schematic: same as the ultrasonic lesson (with voltage divider).`],
 quiz:[['Before handing in a schematic, check that...',['Pins match the code and GND is shown','It is colourful','It has no labels'],'Those are the marks you can lose.'],
  ['ECHO connects to the ESP32...',['Through a voltage divider','Directly from 5 V','To 3V3'],'5 V must be reduced.'],
  ['In setup() for ultrasonic, ECHO is...',['INPUT','OUTPUT','INPUT_PULLUP'],'The ESP32 listens on it.']]}
];
