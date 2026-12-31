# IoT exam trainer

A phone app for practising ESP32 exam topics: button + LED, ADC, PWM, ultrasonic, joystick, DHT11, I2C and WiFi.

- 24 short lessons with circuits, code and a quiz
- Mixed MCQs and real-life scenarios
- 14 code-writing tasks, run on a small pretend ESP32 (`sim.js`)
- Works offline. Progress stays in the phone's local storage

## Put it on an iPhone

Open the site in Safari, tap **Share**, then **Add to Home Screen**.

## Work on it

```
python -m http.server 8123
node test.js
```

There is no build step. After changing any file, raise the number in `sw.js`, or phones keep the old version.
