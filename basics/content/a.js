// boards: which boards the example is for. sim: how the simulator runs it (see tools/check_code.py).
ENTRIES.push(
{ id: "sketch", title: "Sketch Structure", cat: "Program", tags: ["setup", "loop", "ino", "program", "main"], boards: ["uno", "esp32"], sim: { seconds: 2.6 },
  sum: "An Arduino program is called a sketch. setup() runs once, then loop() runs over and over.",
  syn: [
    ["void setup() { }", "Runs once, at power-on or reset."],
    ["void loop() { }", "Runs again and again after setup()."],
    ["const int LED = 13;", "Name a pin once, at the top."],
    ["delay(500);", "Wait 500 milliseconds. Nothing else runs meanwhile."],
    ["#include <Wire.h>", "Use a library."],
    ["#if defined(ESP32)", "Code for one kind of board only. End with #endif."],
  ],
  code: String.raw`int count = 0;                 // outside loop(), so it keeps its value

void setup() {
  Serial.begin(115200);
  delay(100);
  Serial.println("setup runs once");
}

void loop() {
  count = count + 1;
  Serial.print("loop number ");
  Serial.println(count);
  delay(1000);
}`,
  gotchas: ["A variable made inside loop() starts over on every pass. Make it outside, or write static in front of it.", "The .ino file must sit in a folder with the same name."],
  docs: [["Arduino: sketch specification", "https://docs.arduino.cc/arduino-cli/sketch-specification/"], ["Arduino language reference", "https://docs.arduino.cc/language-reference/"]], see: ["millis", "serial"] },
{ id: "serial", title: "Serial: Print & Read", cat: "Program", tags: ["serial monitor", "print", "println", "debug", "usb", "baud"], boards: ["uno", "esp32"], sim: { seconds: 1.5, send: "25\n" },
  sum: "Send text to your computer over USB, and read what you type back. It's your main debugging tool.",
  syn: [
    ["Serial.begin(115200);", "Start. The Serial Monitor must use the same number."],
    ["Serial.print(x);  Serial.println(x);", "Print; print and end the line."],
    ["Serial.println(volts, 3);", "A decimal number with 3 places."],
    ["Serial.println(value, HEX);", "In hexadecimal. Also BIN."],
    ["Serial.printf(\"%d C\\n\", temp);", "Formatted text. ESP32 only."],
    ["Serial.available()", "How many characters are waiting."],
    ["Serial.readStringUntil('\\n')", "Read a line."],
    ["Serial.parseInt()", "Read a whole number."],
  ],
  code: String.raw`void setup() {
  Serial.begin(115200);
  Serial.println("Type a temperature in C, then press Enter");
}

void loop() {
  if (Serial.available() > 0) {
    String line = Serial.readStringUntil('\n');
    float c = line.toFloat();
    Serial.print(c, 1);
    Serial.print(" C is ");
    Serial.print(c * 9 / 5 + 32, 1);
    Serial.println(" F");
  }
}`,
  gotchas: ["Strange symbols mean the speeds don't match. Set the Serial Monitor to the number in Serial.begin().", "On the Uno, pins 0 and 1 are the USB serial line. Leave them unconnected, or uploads can fail.", "Set the Serial Monitor to send a New Line, or readStringUntil waits a full second."],
  docs: [["Arduino: Serial", "https://docs.arduino.cc/language-reference/en/functions/communication/serial/"], ["Using the Serial Monitor", "https://docs.arduino.cc/software/ide-v2/tutorials/ide-v2-serial-monitor/"]], see: ["sketch"] },
{ id: "digital", title: "Digital Pins: On & Off", cat: "Pins", tags: ["pinMode", "digitalWrite", "digitalRead", "HIGH", "LOW", "INPUT_PULLUP", "button"], boards: ["uno", "esp32"], sim: { seconds: 1.4, pins: [[0.5, 4, 0], [1.0, 4, 1]] },
  sum: "A digital pin is either HIGH (on) or LOW (off). Choose its direction first.",
  syn: [
    ["pinMode(LED, OUTPUT);", "The board drives this pin."],
    ["pinMode(BUTTON, INPUT_PULLUP);", "Read this pin; it rests at HIGH."],
    ["digitalWrite(LED, HIGH);", "Turn it on. LOW turns it off."],
    ["digitalRead(BUTTON)", "HIGH or LOW."],
    ["digitalWrite(LED, !digitalRead(LED));", "Flip it."],
  ],
  code: String.raw`const int LED = 13;      // the Uno's built-in LED; on an ESP32, wire one here
const int BUTTON = 4;    // button between this pin and GND

bool before = HIGH;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  bool now = digitalRead(BUTTON);
  if (now != before) {
    before = now;
    digitalWrite(LED, now == LOW ? HIGH : LOW);
    Serial.println(now == LOW ? "pressed" : "released");
    delay(20);           // ignore the contacts bouncing
  }
}`,
  gotchas: ["With INPUT_PULLUP, pressed reads LOW. That's normal: the button connects the pin to ground.", "An input with nothing connected and no pull-up gives random readings.", "LED_BUILTIN isn't defined for a generic ESP32 board, so that name won't compile there. Many boards have an LED on pin 2."],
  docs: [["Arduino: digital pins", "https://docs.arduino.cc/learn/microcontrollers/digital-pins/"], ["ESP32: GPIO", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html"]], see: ["interrupts"] },
{ id: "analog-in", title: "Analog Input: Read a Voltage", cat: "Pins", tags: ["analogRead", "ADC", "sensor", "potentiometer", "volts", "map"], boards: ["uno", "esp32"], sim: { seconds: 0.6, analog: { 0: 2.5 }, only: "uno" },
  sum: "Turn a voltage on a pin into a number. The Uno gives 0 to 1023 for 0 to 5 V; the ESP32 gives 0 to 4095 for 0 to about 3.1 V.",
  syn: [
    ["analogRead(A0)", "Read the pin."],
    ["raw * 5.0 / 1023.0", "Volts on the Uno."],
    ["analogReadMilliVolts(34)", "Millivolts, using the chip's own calibration. ESP32 only."],
    ["map(raw, 0, 1023, 0, 100)", "Stretch one range onto another. Whole numbers only."],
    ["constrain(x, 0, 100)", "Keep a value inside limits."],
  ],
  code: String.raw`const int SENSOR = A0;   // on an ESP32 this is GPIO 36, often labeled VP

void setup() {
  Serial.begin(115200);
}

void loop() {
  int raw = analogRead(SENSOR);
#if defined(ESP32)
  float volts = analogReadMilliVolts(SENSOR) / 1000.0;
#else
  float volts = raw * 5.0 / 1023.0;
#endif
  Serial.print(raw);
  Serial.print("  ");
  Serial.print(volts, 2);
  Serial.println(" V");
  delay(500);
}`,
  gotchas: ["Never put more than 3.3 V on an ESP32 pin, or more than 5 V on an Uno pin.", "On the ESP32, use GPIO 32 to 39 for analog. The other analog pins (ADC2) don't work while Wi-Fi is on.", "The ESP32 reads poorly close to 0 V and close to its top end. Keep the signal in between."],
  docs: [["Arduino: analogRead()", "https://docs.arduino.cc/language-reference/en/functions/analog-io/analogRead/"], ["ESP32: ADC", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html"]], see: ["smoothing"] },
{ id: "smoothing", title: "Smooth Noisy Readings", cat: "Pins", tags: ["filter", "average", "noise", "moving average", "median", "exponential"], boards: ["uno", "esp32"], sim: { seconds: 0.4 },
  sum: "Sensor readings jump around. Average several, or let each new reading nudge the old value.",
  syn: [
    ["sum += analogRead(A0);", "Add up several readings, then divide."],
    ["smooth += 0.2 * (raw - smooth);", "Move 20% of the way to each new reading."],
    ["0.05 to 0.3", "Smaller is steadier but slower to react."],
  ],
  code: String.raw`// Made-up readings with one bad spike, so you can see the effect without a sensor
const int readings[] = {500, 504, 498, 900, 501, 497, 503, 499};

void setup() {
  Serial.begin(115200);
  delay(100);
  float smooth = readings[0];
  Serial.println("raw smooth");
  for (int raw : readings) {
    smooth += 0.2 * (raw - smooth);
    Serial.print(raw);
    Serial.print(" ");
    Serial.println(smooth, 0);
  }
}

void loop() {}`,
  gotchas: ["Smoothing adds delay. Don't smooth a signal you must react to at once.", "One wild spike still shifts an average. Sorting a few readings and taking the middle one ignores it completely."],
  docs: [["Arduino: smoothing example", "https://docs.arduino.cc/built-in-examples/analog/Smoothing/"]], see: ["analog-in"] },
{ id: "pwm", title: "PWM: Dim & Control Speed", cat: "Pins", tags: ["analogWrite", "ledc", "duty cycle", "fade", "brightness", "motor speed"], boards: ["uno", "esp32"],
  sum: "Switch a pin on and off so fast that it acts like something in between. The share of time it's on is the duty cycle.",
  syn: [
    ["analogWrite(5, 128);", "Half on. 0 is off and 255 is fully on, on both boards."],
    ["Uno pins 3, 5, 6, 9, 10, 11", "The only Uno pins that can do this. They're marked ~."],
    ["ledcAttach(5, 20000, 10);", "ESP32: choose the frequency (20 kHz) and 10-bit steps."],
    ["ledcWrite(5, 512);", "ESP32: set the duty. Full on at 10 bits is 1024."],
  ],
  code: String.raw`const int LED = 5;       // works for PWM on both boards

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int level = 0; level <= 255; level += 5) {
    analogWrite(LED, level);
    delay(20);
  }
  for (int level = 255; level >= 0; level -= 5) {
    analogWrite(LED, level);
    delay(20);
  }
}`,
  gotchas: ["PWM isn't a steady voltage. A sensor input or a delicate part may not like it.", "On the Uno, the Servo library turns off PWM on pins 9 and 10.", "In ESP32 core 4, full on for ledcWrite() is 256 at 8 bits, not 255 as in older versions. analogWrite() didn't change."],
  docs: [["Arduino: analogWrite()", "https://docs.arduino.cc/language-reference/en/functions/analog-io/analogWrite/"], ["ESP32: LED control (LEDC)", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html"], ["ESP32: what changed in core 4", "https://docs.espressif.com/projects/arduino-esp32/en/latest/migration_guides/3.x_to_4.0.html"]], see: ["digital"] },
{ id: "millis", title: "Timing Without delay()", cat: "Time", tags: ["millis", "micros", "non-blocking", "timer", "multitask", "blink without delay"], boards: ["uno", "esp32"], sim: { seconds: 3.2 },
  sum: "millis() is the time since power-on. Check it instead of waiting, and the board can do several jobs at once.",
  syn: [
    ["millis()", "Milliseconds since power-on."],
    ["micros()", "Microseconds, for short timing."],
    ["unsigned long last = 0;", "Store times in this type."],
    ["if (millis() - last >= 1000)", "Has a second passed?"],
    ["last += 1000;", "Set up the next one without drifting."],
  ],
  code: String.raw`unsigned long lastBlink = 0;
unsigned long lastReport = 0;
bool on = false;

void setup() {
  Serial.begin(115200);
}

void loop() {
  if (millis() - lastBlink >= 500) {      // job 1: twice a second
    lastBlink += 500;
    on = !on;
    Serial.println(on ? "LED on" : "LED off");
  }
  if (millis() - lastReport >= 1500) {    // job 2: every 1.5 seconds
    lastReport += 1500;
    Serial.println("  report");
  }
}`,
  gotchas: ["Always subtract: millis() - last >= wait. It keeps working when millis() starts over at 0 after about 50 days.", "An int is too small for this on the Uno; it overflows after 32 seconds."],
  docs: [["Arduino: blink without delay", "https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/"], ["Arduino: millis()", "https://docs.arduino.cc/language-reference/en/functions/time/millis/"]], see: ["interrupts"] },
{ id: "interrupts", title: "Interrupts", cat: "Time", tags: ["attachInterrupt", "ISR", "volatile", "IRAM_ATTR", "pulse", "rpm", "wheel speed"], boards: ["uno", "esp32"], sim: { seconds: 1.2, pulses: { pin: 2, hz: 50 }, only: "uno" },
  sum: "Run a tiny function the moment a pin changes, whatever loop() is doing. Good for counting pulses, such as wheel speed.",
  syn: [
    ["attachInterrupt(digitalPinToInterrupt(2), count, FALLING);", "Call count() when pin 2 goes from HIGH to LOW."],
    ["RISING, FALLING, CHANGE", "Which change to react to."],
    ["volatile unsigned long pulses;", "Needed for a variable the interrupt changes."],
    ["noInterrupts();  interrupts();", "Pause and resume, to copy a value safely."],
    ["void IRAM_ATTR count()", "The ESP32 needs this word on interrupt functions."],
    ["Uno: pins 2 and 3 only", "On the ESP32, any input pin works."],
  ],
  code: String.raw`#if !defined(ESP32)
#define IRAM_ATTR               // only the ESP32 needs it
#endif

const int SENSOR = 2;           // one pulse for each turn of the wheel
volatile unsigned long pulses = 0;
unsigned long last = 0;

void IRAM_ATTR countPulse() {
  pulses = pulses + 1;
}

void setup() {
  Serial.begin(115200);
  pinMode(SENSOR, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(SENSOR), countPulse, FALLING);
}

void loop() {
  if (millis() - last >= 1000) {
    last += 1000;
    noInterrupts();
    unsigned long n = pulses;
    pulses = 0;
    interrupts();
    Serial.print(n * 60);
    Serial.println(" rpm");
  }
}`,
  gotchas: ["Keep the function tiny: count or set a flag. No delay(), no Serial.print().", "A mechanical button bounces and triggers many times. Interrupts suit clean signals, such as a Hall sensor."],
  docs: [["Arduino: attachInterrupt()", "https://docs.arduino.cc/language-reference/en/functions/external-interrupts/attachInterrupt/"], ["ESP32: GPIO interrupts", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html"]], see: ["millis"] },
{ id: "types", title: "Number Types & Memory", cat: "Memory", tags: ["int", "long", "float", "overflow", "uint8_t", "RAM", "F macro", "PROGMEM"], boards: ["uno", "esp32"], sim: { seconds: 0.3 },
  sum: "The same type can be a different size on each board. The Uno has only 2 KB of memory for variables; the ESP32 has about 320 KB.",
  syn: [
    ["int", "Uno: −32,768 to 32,767. ESP32: about ±2.1 billion."],
    ["long, unsigned long", "32 bits on both boards."],
    ["uint8_t, int16_t, uint32_t", "Exact sizes, the same everywhere."],
    ["float", "Decimals, about 7 digits."],
    ["Serial.println(F(\"text\"));", "Uno: keep the text out of the small RAM."],
    ["ESP.getFreeHeap()", "ESP32: free memory in bytes."],
  ],
  code: String.raw`void setup() {
  Serial.begin(115200);
  delay(100);
  Serial.print("int is ");
  Serial.print(sizeof(int) * 8);
  Serial.println(" bits here");

  int16_t small = 200;
  int16_t wrong = small * small;             // 40,000 doesn't fit in 16 bits
  int32_t right = (int32_t)small * small;
  Serial.println(wrong);
  Serial.println(right);
}

void loop() {}`,
  gotchas: ["On the Uno, 200 * 200 overflows even if you store it in a long, because the math itself is done in 16 bits. Write 200L * 200.", "Running out of RAM on the Uno causes random resets, not an error message. Watch the memory figure after compiling.", "The String type can break memory into small pieces over time on the Uno. Use char arrays for programs that run for days."],
  docs: [["Arduino: memory guide", "https://docs.arduino.cc/learn/programming/memory-guide/"], ["Arduino: int", "https://docs.arduino.cc/language-reference/en/variables/data-types/int/"]] },
{ id: "save-settings", title: "Keep a Value After Power-Off", cat: "Memory", tags: ["EEPROM", "Preferences", "NVS", "nonvolatile", "store", "persist"], boards: ["esp32"], sim: { seconds: 1.5 },
  sum: "Use EEPROM on the Uno and Preferences on the ESP32. Both survive losing power.",
  syn: [
    ["EEPROM.put(0, value);", "Uno: store at address 0. Writes only what changed."],
    ["EEPROM.get(0, value);", "Uno: read it back."],
    ["prefs.begin(\"app\");", "ESP32: open a named space."],
    ["prefs.putInt(\"boots\", 5);", "ESP32: store under a name of up to 15 characters."],
    ["prefs.getInt(\"boots\", 0)", "ESP32: read it, or 0 if it isn't there."],
    ["prefs.clear();", "ESP32: forget everything in this space."],
  ],
  code: String.raw`#include <Preferences.h>

Preferences prefs;

void setup() {
  Serial.begin(115200);
  prefs.begin("app");
  int boots = prefs.getInt("boots", 0) + 1;
  prefs.putInt("boots", boots);
  prefs.end();
  Serial.printf("started %d time(s)\n", boots);
}

void loop() {}`,
  gotchas: ["This memory wears out. The Uno's is rated for 100,000 writes per spot, so save when a value changes, not on every loop.", "New EEPROM reads as 255 or −1, not 0. Check for that the first time."],
  docs: [["Arduino: EEPROM guide", "https://docs.arduino.cc/learn/programming/eeprom-guide/"], ["ESP32: Preferences", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/preferences.html"]] });
