ENTRIES.push(
{ id: "teensy-board", title: "The Board & Its Limits", cat: "Board", tags: ["teensy 4.1", "pins", "specs", "3.3V", "compare", "vs esp32", "sparkfun", "pjrc"],
  sum: "Hundreds of times faster than an Uno, but with more delicate pins.",
  syn: [
    ["600 MHz ARM Cortex-M7", "With fast hardware for decimal math."],
    ["1 MB of RAM, 8 MB of flash", "512 KB of the RAM is extra fast."],
    ["55 pins, 42 along the edges", "35 can do PWM, 18 are analog inputs."],
    ["3.3 V only", "5 V on any pin can destroy the chip."],
    ["4 mA per pin", "The recommended limit, much lower than an Uno's. Use a transistor for almost everything."],
    ["3 CAN, 8 serial, 3 SPI, 3 I2C", "One of the CAN ports also does the faster CAN FD."],
    ["SD card slot, Ethernet chip", "Ethernet needs a small add-on kit. No Wi-Fi or Bluetooth."],
    ["LED_BUILTIN is pin 13", "The orange LED."],
  ],
  gotchas: ["To power it from USB and your own 5 V supply at the same time, cut the VUSB–VIN link on the back first.", "Boards come with or without the Ethernet chip. Check before buying if you need it.", "PJRC designs the Teensy, and SparkFun now makes and sells it."],
  docs: [["PJRC: Teensy 4.1", "https://www.pjrc.com/store/teensy41.html"], ["PJRC: external power", "https://www.pjrc.com/teensy/external_power.html"]], see: ["teensy-setup"] },
{ id: "teensy-setup", title: "Set Up the Software", cat: "Board", tags: ["teensyduino", "install", "boards manager", "arduino ide", "platformio", "loader", "button"], lang: "text",
  sum: "Use the Arduino IDE with PJRC's add-on, or PlatformIO.",
  syn: [
    ["1. Arduino IDE > Settings > Additional boards manager URLs", "On Windows and Linux: File > Preferences."],
    ["https://www.pjrc.com/teensy/package_teensy_index.json", "2. Paste this address."],
    ["3. Boards Manager: search Teensy, install", "It comes with many libraries, including the ones for CAN and SD."],
    ["4. Tools > Board > Teensy 4.1", "Then choose the port marked Teensy."],
    ["PlatformIO: platform = teensy, board = teensy41", "In platformio.ini."],
    ["Press the button on the board", "If it doesn't start the upload by itself."],
    ["Hold the button 15 seconds", "Erases the program and restores the blinking LED."],
    ["Tools > USB Type", "Can act as a keyboard, MIDI device or more, not only serial."],
  ],
  gotchas: ["On a Teensy, Serial is USB and ignores the baud rate. Serial1 to Serial8 are the pins.", "Serial isn't ready at once. To see your first lines, wait: while (!Serial && millis() < 3000);", "On Linux, install PJRC's udev rules file first."],
  docs: [["PJRC: download and install", "https://www.pjrc.com/teensy/td_download.html"], ["PlatformIO: Teensy 4.1", "https://docs.platformio.org/en/latest/boards/teensy/teensy41.html"]], see: ["teensy-board"] },
{ id: "teensy-can", title: "Read a CAN Bus", cat: "Logging & CAN", tags: ["FlexCAN_T4", "CAN1", "CAN bus", "telemetry", "formula sae", "ecu", "transceiver"], boards: ["teensy"],
  sum: "The FlexCAN_T4 library comes with the Teensy software. Each CAN port needs its own 3.3 V transceiver.",
  syn: [
    ["CAN1: TX 22, RX 23", "CAN2: TX 1, RX 0. CAN3 (also FD): TX 31, RX 30."],
    ["FlexCAN_T4<CAN1, RX_SIZE_256, TX_SIZE_16> can;", "Choose the port and how many messages to keep waiting."],
    ["can.begin();  can.setBaudRate(500000);", "Match the other devices."],
    ["can.setMBFilter(REJECT_ALL);", "Then can.setMBFilter(MB0, 0x100) lets one ID through."],
    ["if (can.read(msg))", "Get the next message, if there is one."],
    ["msg.id, msg.len, msg.buf[0]", "Its ID, length and first byte."],
    ["can.write(msg);", "Send one."],
  ],
  code: String.raw`#include <FlexCAN_T4.h>

FlexCAN_T4<CAN1, RX_SIZE_256, TX_SIZE_16> can;

void setup() {
  Serial.begin(115200);
  can.begin();
  can.setBaudRate(500000);
}

void loop() {
  CAN_message_t msg;
  while (can.read(msg)) {
    Serial.printf("%lu 0x%03lX", millis(), msg.id);
    for (int i = 0; i < msg.len; i++) Serial.printf(" %02X", msg.buf[i]);
    Serial.println();

    if (msg.id == 0x100 && msg.len >= 2) {          // your own message layout
      int rpm = (msg.buf[0] << 8) | msg.buf[1];
      Serial.printf("rpm %d\n", rpm);
    }
  }
}`,
  gotchas: ["Use a 3.3 V transceiver, such as the SN65HVD230 or TCAN332. A 5 V one can send 5 V into the pin.", "Nothing arriving? Check the bit rate, the two 120 Ω resistors, and that CANH and CANL aren't swapped.", "If you only want to listen, unplug the transceiver's TX wire. Then you can't disturb the bus by accident."],
  docs: [["FlexCAN_T4 library", "https://github.com/tonton81/FlexCAN_T4"], ["PJRC: Teensy 4.1 pins", "https://www.pjrc.com/store/teensy41.html"]], see: ["teensy-sd"] },
{ id: "teensy-sd", title: "Log to the SD Card", cat: "Logging & CAN", tags: ["SD", "BUILTIN_SDCARD", "csv", "data logger", "flush", "file", "sdfat"], boards: ["teensy"],
  sum: "Write lines to a new file each time it starts, and save regularly so a power cut costs you a second, not the whole run.",
  syn: [
    ["SD.begin(BUILTIN_SDCARD)", "Use the slot on the board. False if there's no card."],
    ["SD.open(\"log001.csv\", FILE_WRITE)", "Open a file and add to its end."],
    ["file.printf(\"%lu,%d\\n\", millis(), x);", "Write one line."],
    ["file.flush();", "Really save it. Do this about once a second."],
    ["SD.exists(name)", "Is there already a file with this name?"],
  ],
  code: String.raw`#include <SD.h>

File logFile;
elapsedMillis sinceSample, sinceSave;     // count up by themselves

void setup() {
  Serial.begin(115200);
  if (!SD.begin(BUILTIN_SDCARD)) {
    Serial.println("no SD card");
    while (true) {}
  }
  char name[16];
  for (int n = 1; n < 1000; n++) {        // first unused number
    snprintf(name, sizeof(name), "log%03d.csv", n);
    if (!SD.exists(name)) break;
  }
  logFile = SD.open(name, FILE_WRITE);
  logFile.println("ms,sensor");
}

void loop() {
  if (sinceSample >= 10) {                // 100 times a second
    sinceSample -= 10;
    logFile.printf("%lu,%d\n", millis(), analogRead(A0));
  }
  if (sinceSave >= 1000) {
    sinceSave = 0;
    logFile.flush();
  }
}`,
  gotchas: ["Cards sometimes pause for tens of milliseconds or more while writing. For fast logging, collect data in a buffer from a timer and write it from loop().", "Formatting text is slow and makes big files. For thousands of samples a second, write the raw bytes and convert them later.", "Vibration can loosen a card. Tape it in."],
  docs: [["Teensy SD library", "https://github.com/PaulStoffregen/SD"], ["SdFat library", "https://github.com/greiman/SdFat"]], see: ["teensy-can", "teensy-timing"] },
{ id: "teensy-timing", title: "Exact Timing", cat: "Timing", tags: ["IntervalTimer", "elapsedMillis", "elapsedMicros", "sample rate", "interrupt", "jitter"], boards: ["teensy"],
  sum: "elapsedMillis is an easier millis(). IntervalTimer calls a function at an exact rate.",
  syn: [
    ["elapsedMillis t;", "Counts up by itself. Compare it, then set it back to 0."],
    ["elapsedMicros t;", "The same, in microseconds."],
    ["IntervalTimer timer;", "Up to 4 at once."],
    ["timer.begin(sample, 1000);", "Call sample() every 1000 µs."],
    ["timer.end();", "Stop."],
    ["analogReadResolution(12);", "Read 0 to 4095 instead of 0 to 1023."],
  ],
  code: String.raw`IntervalTimer timer;
volatile int samples[256];
volatile uint32_t head = 0;               // total samples taken

void sample() {                           // runs 1000 times a second
  samples[head % 256] = analogRead(A0);
  head = head + 1;
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  timer.begin(sample, 1000);
}

void loop() {
  static uint32_t tail = 0;               // total samples handled
  while (tail != head) {
    int value = samples[tail % 256];
    tail++;
    if (tail % 1000 == 0) Serial.printf("%lu samples, latest %d\n", tail, value);
  }
}`,
  gotchas: ["The timer's function is an interrupt. Keep it short, and don't print or write to the card inside it.", "If loop() falls more than 256 samples behind here, the oldest ones are overwritten. Make the buffer bigger if you write to an SD card."],
  docs: [["PJRC: IntervalTimer", "https://www.pjrc.com/teensy/td_timing_IntervalTimer.html"], ["PJRC: elapsedMillis", "https://www.pjrc.com/teensy/td_timing_elaspedMillis.html"]], see: ["teensy-sd"] });
