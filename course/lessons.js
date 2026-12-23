// The Arduino & ESP32 course. wire: what to connect. boards and sim: see tools/check_code.py.
ENTRIES.push(
{ id: "blink", lesson: 1, title: "Blink a Light", tags: ["led", "upload", "setup", "loop"], boards: ["uno", "esp32"], sim: { seconds: 3.4, watch: 13 },
  sum: "Set up the software, send your first program to the board, and make something happen.",
  wire: ["Uno: nothing. It has a light on pin 13.", "ESP32: pin 13 → 220 Ω resistor → long leg of an LED. Short leg → GND."],
  steps: [
    "Install the Arduino IDE. For an ESP32, open Boards Manager on the left, search for esp32, and install the one by Espressif Systems.",
    "Plug the board in with a USB cable that carries data. Some only charge.",
    "Choose your board and port at the top of the window. For most ESP32 boards, pick ESP32 Dev Module.",
    "Paste the program, then press the arrow button to upload. If an ESP32 says Connecting..., hold its BOOT button until the upload starts.",
    "setup() runs once. loop() runs forever. delay(500) waits half a second.",
    "No board yet? Everything in this course also works in Wokwi, a free simulator in your browser.",
  ],
  syn: [["pinMode(LED, OUTPUT);", "This pin sends power out."], ["digitalWrite(LED, HIGH);", "On. LOW is off."], ["delay(500);", "Wait 500 milliseconds."], ["// note", "A comment, ignored by the board."]],
  code: String.raw`const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);   // on
  delay(500);
  digitalWrite(LED, LOW);    // off
  delay(500);
}`,
  task: "Make the light blink like a heartbeat: two quick flashes, then a one-second pause.",
  solution: String.raw`const int LED = 13;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(100);
  digitalWrite(LED, LOW);
  delay(150);
  digitalWrite(LED, HIGH);
  delay(100);
  digitalWrite(LED, LOW);
  delay(1000);
}`,
  gotchas: ["Unplug the board before you change any wires.", "An LED without a resistor can burn out, and can damage the pin."],
  docs: [["Arduino: Blink", "https://docs.arduino.cc/built-in-examples/basics/Blink/"], ["Espressif: install the ESP32 core", "https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html"]],
  ref: [["ides", "arduino-ide", "Arduino IDE"], ["ides", "upload-fails", "Upload Doesn't Work"], ["ides", "wokwi", "Wokwi"]] },
{ id: "print", lesson: 2, title: "Talk to Your Computer", tags: ["serial", "print", "variable", "monitor"], boards: ["uno", "esp32"], sim: { seconds: 3.3 }, solutionSim: { seconds: 7 },
  sum: "Print messages from the board to your screen. This is how you find out what your program is doing.",
  wire: ["Nothing. The USB cable is enough."],
  steps: [
    "Serial.begin(115200) starts the connection. The number is the speed.",
    "Open the Serial Monitor (magnifying glass, top right) and set it to the same number, 115200.",
    "print() stays on the line. println() ends it.",
    "A variable made at the top, outside both functions, keeps its value from one loop to the next.",
  ],
  syn: [["Serial.begin(115200);", "Start, once, in setup()."], ["Serial.print(\"count \");", "Print text."], ["Serial.println(count);", "Print a value and end the line."], ["int count = 0;", "A whole number."]],
  code: String.raw`int count = 0;

void setup() {
  Serial.begin(115200);
  Serial.println("Hello from the board!");
}

void loop() {
  count = count + 1;
  Serial.print("count ");
  Serial.println(count);
  delay(1000);
}`,
  task: "Count down from 5 to 0, one number per second. Then print Liftoff! once and stop counting.",
  solution: String.raw`int count = 5;

void setup() {
  Serial.begin(115200);
}

void loop() {
  if (count >= 0) {
    Serial.println(count);
    if (count == 0) Serial.println("Liftoff!");
    count = count - 1;
    delay(1000);
  }
}`,
  gotchas: ["Strange symbols mean the two speeds don't match.", "Close the Serial Monitor in other programs before you upload."],
  docs: [["Arduino: using the Serial Monitor", "https://docs.arduino.cc/software/ide-v2/tutorials/ide-v2-serial-monitor/"]],
  ref: [["basics", "serial", "Serial: Print & Read"]] },
{ id: "button", lesson: 3, title: "Read a Button", tags: ["input", "digitalRead", "if", "pull-up"], boards: ["uno", "esp32"], sim: { seconds: 1.6, pins: [[0.5, 4, 0], [1.0, 4, 1]] }, solutionSim: { seconds: 2.5, pins: [[0.5, 4, 0], [0.8, 4, 1], [1.5, 4, 0], [1.8, 4, 1]] },
  sum: "Make the board react to you.",
  wire: ["Button: one leg to pin 4, the leg diagonally opposite to GND.", "The LED from lesson 1, on pin 13."],
  steps: [
    "INPUT_PULLUP makes the pin rest at HIGH, using a resistor inside the chip.",
    "Pressing the button connects the pin to GND, so it reads LOW. Pressed is LOW: it feels backwards, but it's normal.",
    "Remember the last state, and only print when it changes. Otherwise it prints thousands of lines.",
    "The short delay skips the moment when the metal contacts bounce.",
  ],
  syn: [["pinMode(BUTTON, INPUT_PULLUP);", "Read this pin. Rests at HIGH."], ["digitalRead(BUTTON)", "HIGH or LOW."], ["if (now != before)", "Did it change?"], ["bool", "True or false."]],
  code: String.raw`const int LED = 13;
const int BUTTON = 4;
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
    if (now == LOW) {
      digitalWrite(LED, HIGH);
      Serial.println("pressed");
    } else {
      digitalWrite(LED, LOW);
      Serial.println("released");
    }
    delay(20);
  }
}`,
  task: "Make it a light switch: press once for on, press again for off. Print the new state each time.",
  solution: String.raw`const int LED = 13;
const int BUTTON = 4;
bool before = HIGH;
bool lightOn = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  bool now = digitalRead(BUTTON);
  if (now != before) {
    before = now;
    if (now == LOW) {              // only when it goes down
      lightOn = !lightOn;
      digitalWrite(LED, lightOn ? HIGH : LOW);
      Serial.println(lightOn ? "on" : "off");
    }
    delay(20);
  }
}`,
  gotchas: ["Always pressed? You may have used two legs that are already joined. Use opposite corners.", "On an ESP32, pins 34, 35, 36 and 39 have no pull-up inside."],
  docs: [["Arduino: button", "https://docs.arduino.cc/built-in-examples/digital/Button/"]],
  ref: [["wiring", "button", "Buttons"], ["basics", "digital", "Digital Pins"]] },
{ id: "sensor", lesson: 4, title: "Read a Sensor", tags: ["analogRead", "voltage", "potentiometer", "map"], boards: ["uno", "esp32"], sim: { seconds: 0.9, analog: { 0: 3.2 }, only: "uno", lines: 2 },
  sum: "Measure something that can be anywhere in between, such as a knob, light or temperature.",
  wire: ["Potentiometer (a knob): one outer leg to GND.", "The other outer leg to 5V on an Uno, or 3V3 on an ESP32.", "The middle leg to A0. On an ESP32, that's the pin labeled VP or 36."],
  steps: [
    "analogRead() turns the voltage into a number: 0 to 1023 on an Uno, 0 to 4095 on an ESP32.",
    "The #if lines pick the right top value for your board.",
    "map() stretches that range onto 0 to 100.",
    "Open Tools > Serial Plotter and turn the knob to see a live graph.",
  ],
  syn: [["analogRead(A0)", "Read the voltage as a number."], ["map(raw, 0, TOP, 0, 100)", "Change the range."], ["#if defined(ESP32)", "Only for an ESP32."]],
  code: String.raw`const int KNOB = A0;
#if defined(ESP32)
const int TOP = 4095;
#else
const int TOP = 1023;
#endif

void setup() {
  Serial.begin(115200);
}

void loop() {
  int raw = analogRead(KNOB);
  int percent = map(raw, 0, TOP, 0, 100);
  Serial.print(raw);
  Serial.print(" ");
  Serial.println(percent);
  delay(200);
}`,
  task: "Print low, medium or high depending on the knob: below 33%, 33 to 66%, or above 66%.",
  solution: String.raw`const int KNOB = A0;
#if defined(ESP32)
const int TOP = 4095;
#else
const int TOP = 1023;
#endif

void setup() {
  Serial.begin(115200);
}

void loop() {
  int percent = map(analogRead(KNOB), 0, TOP, 0, 100);
  if (percent < 33) {
    Serial.println("low");
  } else if (percent <= 66) {
    Serial.println("medium");
  } else {
    Serial.println("high");
  }
  delay(200);
}`,
  gotchas: ["Never connect 5V to an ESP32 pin. Use 3V3.", "A pin with nothing connected still gives numbers. They mean nothing."],
  docs: [["Arduino: analogRead()", "https://docs.arduino.cc/language-reference/en/functions/analog-io/analogRead/"]],
  ref: [["basics", "analog-in", "Analog Input"], ["wiring", "divider", "Knobs & Resistive Sensors"], ["basics", "smoothing", "Smooth Noisy Readings"]] },
{ id: "dim", lesson: 5, title: "Dim a Light, Drive a Motor", tags: ["pwm", "analogWrite", "for", "mosfet"], boards: ["uno", "esp32"],
  sum: "Control how much, not only on and off.",
  wire: ["Pin 5 → 220 Ω resistor → long leg of an LED. Short leg → GND."],
  steps: [
    "analogWrite() switches the pin on and off hundreds of times a second. The longer it's on, the brighter it looks. This is called PWM.",
    "0 is off, 255 is fully on, 128 is half.",
    "On an Uno, only the pins marked ~ can do this: 3, 5, 6, 9, 10 and 11.",
    "The same signal sets a motor's speed. But a pin is far too weak for a motor, so it must control a transistor that switches the motor's own supply.",
  ],
  syn: [["analogWrite(LED, 128);", "Half brightness."], ["for (int i = 0; i <= 255; i++)", "Count from 0 to 255."]],
  code: String.raw`const int LED = 5;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int level = 0; level <= 255; level++) {   // fade in
    analogWrite(LED, level);
    delay(5);
  }
  for (int level = 255; level >= 0; level--) {   // fade out
    analogWrite(LED, level);
    delay(5);
  }
}`,
  task: "Control the brightness with the knob from lesson 4.",
  solution: String.raw`const int LED = 5;
const int KNOB = A0;
#if defined(ESP32)
const int TOP = 4095;
#else
const int TOP = 1023;
#endif

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  int level = map(analogRead(KNOB), 0, TOP, 0, 255);
  analogWrite(LED, level);
  delay(10);
}`,
  gotchas: ["Never connect a motor straight to a pin. Read the wiring page first: it needs a transistor and a diode.", "Give a motor its own power supply, and join the grounds."],
  docs: [["Arduino: fading", "https://docs.arduino.cc/built-in-examples/basics/Fade/"]],
  ref: [["basics", "pwm", "PWM"], ["wiring", "mosfet", "Motors, Pumps & Relays"], ["wiring", "power", "Power & Safety"]] },
{ id: "together", lesson: 6, title: "Do Two Things at Once", tags: ["millis", "timing", "non-blocking"], boards: ["uno", "esp32"], sim: { seconds: 2.7 }, solutionSim: { seconds: 2, pins: [[0.6, 4, 0], [0.8, 4, 1], [1.4, 4, 0], [1.6, 4, 1]] },
  sum: "delay() makes the board deaf and blind while it waits. Check the clock instead.",
  wire: ["The LED from lesson 1, on pin 13."],
  steps: [
    "millis() is the number of milliseconds since the board started.",
    "Write down when you last did something. When enough time has passed, do it again.",
    "Each job has its own last time, so jobs don't hold each other up.",
    "loop() now runs thousands of times a second, and stays ready for anything else.",
  ],
  syn: [["unsigned long last = 0;", "A type big enough for times."], ["millis() - last >= 500", "Have 500 ms passed?"], ["last += 500;", "Set up the next one."]],
  code: String.raw`const int LED = 13;
unsigned long lastBlink = 0;
unsigned long lastPrint = 0;
bool on = false;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (millis() - lastBlink >= 250) {      // job 1
    lastBlink += 250;
    on = !on;
    digitalWrite(LED, on ? HIGH : LOW);
  }
  if (millis() - lastPrint >= 1000) {     // job 2
    lastPrint += 1000;
    Serial.print("running for ");
    Serial.print(millis() / 1000);
    Serial.println(" s");
  }
}`,
  task: "Add the button from lesson 3 (pin 4). While the light keeps blinking, print the time in milliseconds each time the button is pressed.",
  solution: String.raw`const int LED = 13;
const int BUTTON = 4;
unsigned long lastBlink = 0;
unsigned long lastChange = 0;
bool on = false;
bool before = HIGH;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  if (millis() - lastBlink >= 250) {
    lastBlink += 250;
    on = !on;
    digitalWrite(LED, on ? HIGH : LOW);
  }
  bool now = digitalRead(BUTTON);
  if (now != before && millis() - lastChange > 20) {   // skip the bouncing
    before = now;
    lastChange = millis();
    if (now == LOW) Serial.println(millis());
  }
}`,
  gotchas: ["One delay() anywhere spoils the timing of everything else."],
  docs: [["Arduino: blink without delay", "https://docs.arduino.cc/built-in-examples/digital/BlinkWithoutDelay/"]],
  ref: [["basics", "millis", "Timing Without delay()"], ["basics", "interrupts", "Interrupts"]] },
{ id: "wireless", lesson: 7, title: "Show It on Your Phone", tags: ["wifi", "web server", "esp32", "html"], boards: ["esp32"],
  sum: "The ESP32 can make its own Wi-Fi network and show a web page. This lesson needs an ESP32.",
  wire: ["The knob from lesson 4, but with the middle leg on pin 34."],
  steps: [
    "WiFi.softAP() creates a network called sensor-box. Choose your own password, with at least 8 characters.",
    "Upload, open the Serial Monitor, and note the address it prints. It's usually 192.168.4.1.",
    "Join the network on your phone and type that address into its browser.",
    "showPage() runs each time someone opens the page. The refresh line reloads it every 2 seconds.",
  ],
  syn: [["WiFi.softAP(name, password);", "Make a network."], ["server.on(\"/\", showPage);", "Which function shows the page."], ["server.send(200, \"text/html\", page);", "Send it. 200 means OK."], ["server.handleClient();", "Answer visitors. Must run often."]],
  code: String.raw`#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);

void showPage() {
  int percent = map(analogRead(34), 0, 4095, 0, 100);
  String page = "<meta http-equiv='refresh' content='2'>";
  page += "<h1>Knob: " + String(percent) + "%</h1>";
  server.send(200, "text/html", page);
}

void setup() {
  Serial.begin(115200);
  WiFi.softAP("sensor-box", "changeme123");
  Serial.println(WiFi.softAPIP());
  server.on("/", showPage);
  server.begin();
}

void loop() {
  server.handleClient();
}`,
  task: "Add two links to the page, On and Off, that switch the LED on pin 13. A link looks like <a href='/on'>On</a>.",
  solution: String.raw`#include <WiFi.h>
#include <WebServer.h>

const int LED = 13;
WebServer server(80);

void showPage() {
  String page = "<h1>LED is ";
  page += digitalRead(LED) ? "on" : "off";
  page += "</h1><p><a href='/on'>On</a> <a href='/off'>Off</a></p>";
  server.send(200, "text/html", page);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  WiFi.softAP("sensor-box", "changeme123");
  Serial.println(WiFi.softAPIP());
  server.on("/", showPage);
  server.on("/on", []() { digitalWrite(LED, HIGH); showPage(); });
  server.on("/off", []() { digitalWrite(LED, LOW); showPage(); });
  server.begin();
}

void loop() {
  server.handleClient();
}`,
  gotchas: ["Your phone may complain that there's no internet. Stay connected anyway.", "Anyone with the password can use the page. Don't let it control anything that could hurt someone."],
  docs: [["ESP32: Wi-Fi", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/wifi.html"]],
  ref: [["esp32", "web-server", "Show a Web Page"], ["esp32", "wifi", "Connect to Wi-Fi"], ["esp32", "pins", "Which Pins to Use"]] },
{ id: "project", lesson: 8, title: "Project: Reaction Timer", tags: ["project", "game", "random", "millis"], boards: ["uno", "esp32"], sim: { seconds: 9, pins: "react" }, solutionSim: { seconds: 28, pins: "react", lines: 11 },
  sum: "Build a game: wait for the light, then press as fast as you can.",
  wire: ["The LED on pin 13 and the button on pin 4, as in lesson 3."],
  steps: [
    "Wait a random time, so nobody can guess when the light comes on.",
    "Turn the light on and write down the time.",
    "Wait for the button. The difference is the reaction time.",
    "Check for cheating: a button already held down when the light comes on doesn't count.",
    "This game has only one job at a time, so delay() is fine here.",
  ],
  syn: [["random(2000, 5000)", "A random number from 2000 to 4999."], ["randomSeed(analogRead(A0));", "Start from an unpredictable place."], ["while (digitalRead(BUTTON) == HIGH) {}", "Do nothing until it's pressed."]],
  code: String.raw`const int LED = 13;
const int BUTTON = 4;
unsigned long best = 9999;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  randomSeed(analogRead(A0));        // A0 has nothing connected
}

void loop() {
  Serial.println("Get ready...");
  delay(random(2000, 5000));

  if (digitalRead(BUTTON) == LOW) {
    Serial.println("Too early!");
    delay(1000);
    return;                          // start loop() again
  }

  digitalWrite(LED, HIGH);
  unsigned long start = millis();
  while (digitalRead(BUTTON) == HIGH) {}
  unsigned long time = millis() - start;
  digitalWrite(LED, LOW);

  if (time < best) best = time;
  Serial.print(time);
  Serial.print(" ms, best ");
  Serial.println(best);
  delay(1000);
}`,
  task: "Play five rounds, then print the average and start over.",
  solution: String.raw`const int LED = 13;
const int BUTTON = 4;
const int ROUNDS = 5;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  randomSeed(analogRead(A0));
}

unsigned long playRound() {
  while (true) {
    Serial.println("Get ready...");
    delay(random(2000, 5000));
    if (digitalRead(BUTTON) == HIGH) break;
    Serial.println("Too early!");
    delay(1000);
  }
  digitalWrite(LED, HIGH);
  unsigned long start = millis();
  while (digitalRead(BUTTON) == HIGH) {}
  digitalWrite(LED, LOW);
  return millis() - start;
}

void loop() {
  unsigned long total = 0;
  for (int i = 1; i <= ROUNDS; i++) {
    unsigned long time = playRound();
    total += time;
    Serial.println(time);
    delay(1000);
  }
  Serial.print("average ");
  Serial.println(total / ROUNDS);
}`,
  gotchas: ["The best times are around 200 ms. Much less than 100 ms means someone guessed, or the button bounced."],
  docs: [["Arduino: random()", "https://docs.arduino.cc/language-reference/en/functions/random-numbers/random/"]],
  ref: [["basics", "millis", "Timing Without delay()"], ["buses", "i2c", "I2C: add a display next"]] });
