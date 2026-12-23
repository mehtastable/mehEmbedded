ENTRIES.push(
{ id: "power", title: "Power & Safety", cat: "First", tags: ["current", "mA", "ground", "GND", "supply", "battery", "limits", "short circuit"],
  sum: "Most broken boards come from too much voltage, too much current, or a short circuit.",
  syn: [
    ["Uno pin: 20 mA", "40 mA is the absolute limit, 200 mA for all pins together."],
    ["ESP32 pin: 20 mA or less", "And never more than 3.3 V."],
    ["USB: 500 mA", "For the whole board and everything on it. An ESP32 can use 250 mA or more by itself with Wi-Fi."],
    ["Motors and servos", "Give them their own supply, never the board's 5V pin."],
    ["All grounds together", "Every supply and every board share GND."],
    ["100 nF next to each chip", "And 100 µF or more next to motors and servos."],
    ["Volts = amps × ohms", "Ohm's law, for choosing resistors."],
  ],
  gotchas: ["Change the wiring only with the power off.", "Lithium batteries can catch fire if shorted, punctured or charged wrongly. Use a protected battery and a proper charger.", "Household voltage can kill. Use a finished, certified product for it.", "Random restarts usually mean the voltage dips when something switches on."],
  docs: [["Arduino Uno R3", "https://docs.arduino.cc/hardware/uno-rev3/"], ["ESP32 datasheet (PDF)", "https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf"], ["Adafruit: lithium battery safety", "https://learn.adafruit.com/li-ion-and-lipoly-batteries"]] },
{ id: "divider", title: "Knobs & Resistive Sensors", cat: "Inputs", tags: ["potentiometer", "voltage divider", "thermistor", "LDR", "photoresistor", "light sensor"], boards: ["uno", "esp32"],
  sum: "Two resistors in a row split a voltage. If one of them changes with light or heat, the middle voltage tells you how much.",
  syn: [
    ["Potentiometer: outer pins to V and GND", "Middle pin to an analog input."],
    ["Sensor from V to the pin, 10 kΩ from the pin to GND", "For a light sensor or thermistor."],
    ["Vout = Vin × R2 / (R1 + R2)", "R2 is the one connected to ground."],
    ["ESP32: use 3.3 V", "Not 5 V. Uno: use 5 V."],
  ],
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
  int percent = map(analogRead(KNOB), 0, TOP, 0, 100);
  Serial.println(percent);
  delay(100);
}`,
  gotchas: ["Choose a fixed resistor close to the sensor's middle resistance for the widest range.", "Connecting a potentiometer's middle pin to power or ground can burn it out."],
  docs: [["Arduino: analog input", "https://docs.arduino.cc/built-in-examples/analog/AnalogInput/"], ["SparkFun: voltage dividers", "https://learn.sparkfun.com/tutorials/voltage-dividers/all"]] },
{ id: "button", title: "Buttons", cat: "Inputs", tags: ["button", "debounce", "pull-up", "switch", "toggle"], boards: ["uno", "esp32"], sim: { seconds: 2, pins: [[0.3, 4, 0], [0.302, 4, 1], [0.304, 4, 0], [0.6, 4, 1], [1.2, 4, 0], [1.203, 4, 1], [1.206, 4, 0], [1.5, 4, 1]] },
  sum: "Connect the button between a pin and GND, and use the built-in pull-up. The contacts bounce for a few milliseconds, so wait for them to settle.",
  syn: [
    ["Pin → button → GND", "No resistor needed with INPUT_PULLUP."],
    ["pinMode(BUTTON, INPUT_PULLUP);", "Rests at HIGH; pressed is LOW."],
    ["10 to 50 ms", "How long to wait for the bouncing to stop."],
  ],
  code: String.raw`const int BUTTON = 4;
bool stable = HIGH, last = HIGH;
unsigned long changed = 0;
int presses = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  bool now = digitalRead(BUTTON);
  if (now != last) {                            // still bouncing: start waiting again
    last = now;
    changed = millis();
  }
  if (now != stable && millis() - changed > 25) {
    stable = now;
    if (stable == LOW) {
      presses++;
      Serial.print("press ");
      Serial.println(presses);
    }
  }
}`,
  gotchas: ["On a four-legged button, the legs on the same long side are already connected. Use two opposite corners.", "ESP32 pins 34, 35, 36 and 39 have no pull-up. Add a 10 kΩ resistor to 3.3 V."],
  docs: [["Arduino: debounce", "https://docs.arduino.cc/built-in-examples/digital/Debounce/"]] },
{ id: "led", title: "LEDs", cat: "Outputs", tags: ["LED", "resistor", "anode", "cathode", "neopixel", "WS2812"],
  sum: "An LED always needs a resistor to limit the current.",
  syn: [
    ["Pin → resistor → long leg, short leg → GND", "The long leg is +."],
    ["220 Ω", "Good for most LEDs, on 5 V or 3.3 V."],
    ["R = (V − LED volts) / amps", "Red: about 2 V. Blue and white: about 3 V."],
    ["(5 − 2) / 0.015 = 200 Ω", "Red on an Uno at 15 mA."],
    ["LED strips (WS2812)", "Data pin plus a separate 5 V supply. Up to 60 mA per LED."],
  ],
  gotchas: ["A backwards LED just stays dark. Turn it around.", "Blue and white LEDs may be dim on 3.3 V, because they need almost all of it.", "Laser modules and very bright LEDs can hurt your eyes."],
  docs: [["SparkFun: LEDs", "https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds/all"], ["Adafruit: NeoPixel guide", "https://learn.adafruit.com/adafruit-neopixel-uberguide"]] },
{ id: "mosfet", title: "Motors, Pumps & Relays", cat: "Outputs", tags: ["MOSFET", "transistor", "flyback diode", "motor driver", "H-bridge", "relay", "solenoid", "fan"], boards: ["uno", "esp32"],
  sum: "A pin can't drive a motor. Let it control a MOSFET, which switches the big current.",
  syn: [
    ["Pin → 220 Ω → gate", "And 10 kΩ from gate to source, so it stays off at startup."],
    ["Motor between + and drain, source to GND", "Low-side switching with an N-channel MOSFET."],
    ["Diode across the motor, stripe to +", "Catches the voltage spike when it switches off."],
    ["Logic-level MOSFET", "Must be rated for a 3.3 V gate with an ESP32, such as AO3400A or IRLB8721."],
    ["Forward and reverse", "Use a driver board, such as the DRV8833 or TB6612FNG."],
    ["Relay", "A relay module with its own transistor and diode."],
  ],
  code: String.raw`const int MOTOR = 5;      // to the MOSFET's gate through 220 ohms

void setup() {
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  for (int speed = 80; speed <= 255; speed += 25) {   // too low and it just hums
    analogWrite(MOTOR, speed);
    delay(500);
  }
  analogWrite(MOTOR, 0);
  delay(2000);
}`,
  gotchas: ["Without the diode, the spike can destroy the MOSFET and the board.", "An IRF520 or IRF540 doesn't turn on fully from a 3.3 V pin, and gets hot.", "Join the motor supply's ground to the board's ground.", "Don't switch household power with a bare relay board."],
  docs: [["Arduino: transistor and motor", "https://docs.arduino.cc/learn/electronics/transistor-motor-control/"], ["SparkFun: transistors", "https://learn.sparkfun.com/tutorials/transistors/all"]] },
{ id: "servo", title: "Servos", cat: "Outputs", tags: ["servo", "angle", "ESP32Servo", "pulse", "50 Hz"], boards: ["esp32"],
  sum: "A servo turns to an angle you ask for. The signal is a short pulse 50 times a second: about 0.5 to 2.5 ms long, depending on the servo.",
  syn: [
    ["Red: 5 V supply, brown or black: GND, orange: signal", "Give it its own 5 V supply."],
    ["#include <Servo.h>", "Uno: servo.attach(9); servo.write(90);"],
    ["ESP32Servo library", "The same commands on an ESP32."],
    ["ledcAttach(13, 50, 14);", "ESP32 without a library: 50 Hz, 14-bit."],
    ["1000 to 2000 µs", "A safe range to start with. Widen it slowly."],
  ],
  code: String.raw`const int SERVO = 13;

void setup() {
  ledcAttach(SERVO, 50, 14);                  // 50 pulses a second, 16384 steps
}

void moveTo(int degrees) {
  int us = map(degrees, 0, 180, 1000, 2000);  // pulse length
  ledcWrite(SERVO, us * 16384L / 20000);      // one cycle is 20,000 us
}

void loop() {
  moveTo(0);
  delay(1000);
  moveTo(90);
  delay(1000);
  moveTo(180);
  delay(1000);
}`,
  gotchas: ["Buzzing at the end of its travel means it's pushing against its stop. Narrow the range.", "A small servo can pull 500 mA or more when it's stuck. Powering it from the board causes restarts."],
  docs: [["Arduino: Servo", "https://docs.arduino.cc/libraries/servo/"], ["ESP32: LEDC", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html"]] });
