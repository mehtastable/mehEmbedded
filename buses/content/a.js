ENTRIES.push(
{ id: "which-bus", title: "Which One Is Which?", cat: "Choose", tags: ["compare", "i2c vs spi", "uart", "can", "speed", "distance", "protocol"],
  sum: "Your part's datasheet usually decides. This is what each one is like.",
  syn: [
    ["I2C: 2 wires (SDA, SCL)", "100 to 400 kbit/s, up to about 1 m. Each device has an address."],
    ["SPI: 3 wires + 1 per device", "1 to 40 Mbit/s and more. Keep wires under about 30 cm."],
    ["Serial (UART): TX, RX", "Usually 9,600 to 921,600 bit/s. Two devices only."],
    ["CAN: 2 twisted wires (CANH, CANL)", "Up to 1 Mbit/s over 40 m, or 500 kbit/s over 100 m."],
    ["All of them", "Connect the grounds together too."],
  ],
  gotchas: ["Most \"it doesn't work\" problems are a missing ground, swapped wires, or 5 V on a 3.3 V part.", "The distances are rough guides. Slower speeds reach further."],
  docs: [["Arduino: I2C (Wire)", "https://docs.arduino.cc/learn/communication/wire/"], ["Arduino: SPI", "https://docs.arduino.cc/learn/communication/spi/"], ["Arduino: UART", "https://docs.arduino.cc/learn/communication/uart/"], ["TI: introduction to CAN (PDF)", "https://www.ti.com/lit/an/sloa101b/sloa101b.pdf"]], see: ["levels"] },
{ id: "levels", title: "3.3 V Meets 5 V", cat: "Choose", tags: ["level shifter", "voltage", "logic level", "divider", "5V", "3.3V"],
  sum: "The Uno uses 5 V signals and the ESP32 uses 3.3 V. Sending 5 V into an ESP32 pin can break it.",
  syn: [
    ["5 V → 3.3 V, slow signal", "Two resistors: 1.8 kΩ in line, 3.3 kΩ to ground."],
    ["Both directions, or I2C", "A level-shifter board with BSS138 transistors."],
    ["Fast signals (SPI)", "A buffer chip such as the 74LVC245."],
    ["3.3 V → 5 V input", "Often works directly: the Uno sees 3 V and up as HIGH."],
    ["Always", "Join the grounds of both boards."],
  ],
  gotchas: ["A module's VCC label doesn't tell you its signal voltage. Check for pull-up resistors to 5 V.", "Uno R3 inputs need 3.0 V for a sure HIGH, so 3.3 V works but with little to spare."],
  docs: [["SparkFun: logic levels", "https://learn.sparkfun.com/tutorials/logic-levels/all"], ["Uno R3 chip datasheet (PDF)", "https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf"]], see: ["which-bus"] },
{ id: "i2c", title: "I2C", cat: "Short distance", tags: ["Wire", "SDA", "SCL", "address", "scanner", "pull-up", "sensor"], boards: ["uno", "esp32"], sim: { seconds: 1.5, i2c: [0x3C, 0x68], only: "uno" },
  sum: "Two wires shared by many devices, each with its own address. Run this scanner first to see what's connected.",
  syn: [
    ["Uno: SDA A4, SCL A5", "ESP32: SDA 21, SCL 22."],
    ["Wire.begin();", "Start. ESP32: Wire.begin(sda, scl) uses other pins."],
    ["Wire.setClock(400000);", "Go faster, if the device allows it."],
    ["Wire.beginTransmission(0x68);", "Start talking to one device."],
    ["Wire.write(0x3B);", "Send a byte, such as a register number."],
    ["Wire.endTransmission()", "Send it all. 0 means the device answered."],
    ["Wire.requestFrom(0x68, 6);", "Ask for 6 bytes."],
    ["Wire.read()", "Take one byte."],
  ],
  code: String.raw`#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin();
  int found = 0;
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {      // 0 means something answered
      Serial.print("device at 0x");
      Serial.println(address, HEX);
      found++;
    }
  }
  Serial.print(found);
  Serial.println(" found");
}

void loop() {}`,
  gotchas: ["Both wires need pull-up resistors, often 4.7 kΩ. Most sensor boards include them.", "Two devices with the same address clash. Many have a jumper or pin to change it.", "Datasheets sometimes give an 8-bit address. Divide it by 2 for Arduino."],
  docs: [["Arduino: Wire", "https://docs.arduino.cc/language-reference/en/functions/communication/wire/"], ["ESP32: I2C", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2c.html"]], see: ["spi", "levels"] },
{ id: "spi", title: "SPI", cat: "Short distance", tags: ["MOSI", "MISO", "SCK", "chip select", "CS", "SD card", "display", "mode"], boards: ["uno", "esp32"],
  sum: "Fast and simple. All devices share three wires, and each has its own select wire.",
  syn: [
    ["Uno: COPI 11, CIPO 12, SCK 13", "ESP32: 23, 19, 18."],
    ["COPI is MOSI, CIPO is MISO", "New and old names for the same wires."],
    ["SPI.begin();", "Start."],
    ["SPISettings(1000000, MSBFIRST, SPI_MODE0)", "Speed, bit order and mode, from the datasheet."],
    ["digitalWrite(CS, LOW);", "Select the device. HIGH lets go."],
    ["SPI.transfer(0x80)", "Send a byte and get one back at the same time."],
  ],
  code: String.raw`#include <SPI.h>

const int CS = 5;                         // any free output pin
SPISettings settings(1000000, MSBFIRST, SPI_MODE0);

byte readRegister(byte reg) {
  SPI.beginTransaction(settings);
  digitalWrite(CS, LOW);
  SPI.transfer(reg | 0x80);               // on many sensors, 0x80 means "read"
  byte value = SPI.transfer(0);           // send anything to get the answer
  digitalWrite(CS, HIGH);
  SPI.endTransaction();
  return value;
}

void setup() {
  Serial.begin(115200);
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);                 // not selected yet
  SPI.begin();
  Serial.println(readRegister(0x00), HEX);
}

void loop() {}`,
  gotchas: ["Always reading 0 or 255 usually means the select wire, the mode or the power is wrong.", "Set every device's select pin HIGH before talking to any of them.", "On the Uno, keep pin 10 as an output, or SPI can stop working."],
  docs: [["Arduino: SPI", "https://docs.arduino.cc/language-reference/en/functions/communication/SPI/"], ["ESP32: SPI", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/spi.html"]], see: ["i2c"] },
{ id: "uart", title: "Serial Between Boards", cat: "Between boards", tags: ["UART", "Serial2", "TX", "RX", "SoftwareSerial", "GPS", "nmea"], boards: ["esp32"],
  sum: "Connect TX of one board to RX of the other, both ways, and join the grounds.",
  syn: [
    ["TX → RX, RX → TX, GND → GND", "The two signal wires cross."],
    ["Serial2.begin(9600, SERIAL_8N1, 16, 17);", "ESP32: a second port. RX on 16, TX on 17."],
    ["SoftwareSerial gps(8, 9);", "Uno: RX on 8, TX on 9. Reliable up to about 38,400."],
    ["while (Serial2.available())", "Read everything that's waiting."],
  ],
  code: String.raw`String line;

void setup() {
  Serial.begin(115200);                       // to the computer
  Serial2.begin(9600, SERIAL_8N1, 16, 17);    // to the GPS: RX 16, TX 17
}

void loop() {
  while (Serial2.available()) {
    char c = Serial2.read();
    if (c == '\n') {
      if (line.startsWith("$GPRMC") || line.startsWith("$GNRMC")) Serial.println(line);
      line = "";
    } else if (line.length() < 100) {         // don't grow forever on bad data
      line += c;
    }
  }
}`,
  gotchas: ["Both sides need the same speed.", "The Uno has only one real serial port, and USB uses it.", "An Uno's 5 V TX needs a level shifter before an ESP32's RX."],
  docs: [["ESP32: UART", "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/uart.html"], ["Arduino: SoftwareSerial", "https://docs.arduino.cc/learn/built-in-libraries/software-serial/"]], see: ["levels"] },
{ id: "can-basics", title: "CAN Bus: Wiring & Ideas", cat: "Between boards", tags: ["CANH", "CANL", "termination", "120 ohm", "transceiver", "MCP2515", "SN65HVD230", "TJA1050", "race car", "vehicle", "OBD"],
  sum: "Every device hears every message, and each message has an ID that says what it is. Cars and Formula SAE cars use it.",
  syn: [
    ["CANH and CANL", "A twisted pair that runs past every device."],
    ["120 Ω at each end", "Exactly two. With power off, CANH to CANL should read about 60 Ω."],
    ["Transceiver", "Every device needs one. ESP32: SN65HVD230 (3.3 V)."],
    ["Uno: MCP2515 board", "A CAN controller and transceiver on SPI."],
    ["ID 0x000 to 0x7FF", "A lower ID wins when two devices talk at once."],
    ["Up to 8 bytes", "In each classic CAN message."],
    ["Same bit rate everywhere", "Often 500 kbit/s, or 1 Mbit/s on race cars."],
  ],
  gotchas: ["One device alone always fails: another one must confirm each message. Use two boards, or self-test mode.", "Check the crystal on an MCP2515 board (8 or 16 MHz). The library must be told which.", "Keep branches off the main pair short, under about 30 cm at 1 Mbit/s.", "Only listen on a vehicle's own bus. A bad message can affect the engine or brakes."],
  docs: [["TI: introduction to CAN (PDF)", "https://www.ti.com/lit/an/sloa101b/sloa101b.pdf"], ["TI: SN65HVD230", "https://www.ti.com/product/SN65HVD230"], ["Arduino MCP2515 library", "https://github.com/autowp/arduino-mcp2515"]], see: ["can-esp32"] },
{ id: "can-esp32", title: "CAN on the ESP32", cat: "Between boards", tags: ["TWAI", "twai", "CAN", "self test", "loopback", "telemetry", "dbc"], boards: ["esp32"],
  sum: "The ESP32 has a CAN controller built in; Espressif calls it TWAI. You add only a transceiver. This sketch talks to itself, so you can test one board alone.",
  syn: [
    ["#include \"esp_twai_onchip.h\"", "The current driver. Older examples use driver/twai.h."],
    ["config.io_cfg.tx = GPIO_NUM_25;", "To the transceiver's TX (or D) pin."],
    ["config.bit_timing.bitrate = 500000;", "Must match every other device."],
    ["config.flags.enable_self_test = true;", "Don't wait for another device to confirm."],
    ["twai_node_transmit(node, &frame, 100)", "Send, waiting up to 100 ms for room."],
    ["twai_node_receive_from_isr(node, &frame)", "Read a message, inside the receive callback."],
    ["(data[0] << 8) | data[1]", "Join two bytes into one number."],
  ],
  code: String.raw`#include "esp_twai.h"
#include "esp_twai_onchip.h"

twai_node_handle_t node;
volatile uint32_t lastId = 0;
volatile int lastRpm = -1;

// Called when a message arrives. Keep it short.
bool IRAM_ATTR onReceive(twai_node_handle_t n, const twai_rx_done_event_data_t *, void *) {
  uint8_t data[8];
  twai_frame_t frame = {};
  frame.buffer = data;
  frame.buffer_len = sizeof(data);
  if (twai_node_receive_from_isr(n, &frame) == ESP_OK) {
    lastId = frame.header.id;
    lastRpm = (data[0] << 8) | data[1];
  }
  return false;
}

void setup() {
  Serial.begin(115200);
  twai_onchip_node_config_t config = {};
  config.io_cfg.tx = GPIO_NUM_25;
  config.io_cfg.rx = GPIO_NUM_26;
  config.io_cfg.quanta_clk_out = GPIO_NUM_NC;
  config.io_cfg.bus_off_indicator = GPIO_NUM_NC;
  config.bit_timing.bitrate = 500000;
  config.tx_queue_depth = 5;
  config.flags.enable_self_test = true;      // testing alone: remove both lines
  config.flags.enable_loopback = true;       // once a second device is connected
  ESP_ERROR_CHECK(twai_new_node_onchip(&config, &node));

  twai_event_callbacks_t callbacks = {};
  callbacks.on_rx_done = onReceive;
  ESP_ERROR_CHECK(twai_node_register_event_callbacks(node, &callbacks, NULL));
  ESP_ERROR_CHECK(twai_node_enable(node));
}

void loop() {
  static uint8_t data[2];                    // must still exist while it's being sent
  static twai_frame_t frame = {};
  int rpm = 6500;
  data[0] = rpm >> 8;
  data[1] = rpm & 0xFF;
  frame.header.id = 0x100;
  frame.buffer = data;
  frame.buffer_len = sizeof(data);
  if (twai_node_transmit(node, &frame, 100) != ESP_OK) Serial.println("couldn't send");
  delay(500);
  if (lastRpm >= 0) Serial.printf("id 0x%03lX rpm %d\n", (unsigned long)lastId, (int)lastRpm);
}`,
  gotchas: ["Even this self-test needs the transceiver connected, or a wire from pin 25 to pin 26.", "After many errors the ESP32 stops sending (\"bus off\"). Call twai_node_recover() to start again.", "Bytes can be in either order. Check the other device's documentation or its DBC file."],
  docs: [["Espressif: TWAI (CAN)", "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/twai.html"]], see: ["can-basics"] });
