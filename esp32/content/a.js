ENTRIES.push(
{ id: "pins", title: "Which Pins to Use", cat: "Board", tags: ["pinout", "strapping", "boot", "GPIO", "input only", "ADC2", "safe pins"],
  sum: "Not every pin on an ESP32 board is free to use. Some decide how it starts and some are already taken.",
  syn: [
    ["4, 13, 14, 16–19, 21–23, 25–27, 32, 33", "Safe for almost anything."],
    ["34, 35, 36, 39", "Input only, with no built-in pull-up."],
    ["6–11", "Never use: connected to the flash memory."],
    ["0, 2, 5, 12, 15", "Read at startup. Something connected here can stop the board from starting."],
    ["1, 3", "The USB serial line (TX, RX)."],
    ["32–39", "Analog inputs that still work with Wi-Fi on (ADC1)."],
    ["21 SDA, 22 SCL", "Usual I2C pins."],
    ["23 MOSI, 19 MISO, 18 SCK, 5 SS", "Usual SPI pins."],
    ["25, 26", "True analog outputs: dacWrite(25, 0 to 255)."],
  ],
  gotchas: ["All pins are 3.3 V. 5 V on a pin can damage the chip, so shift the voltage down first.", "Pin 12 held HIGH at power-on stops many boards from starting.", "Boards with a WROVER module use 16 and 17 for extra memory.", "Aim for 20 mA or less from a pin. Use a transistor for anything bigger than an LED."],
  docs: [["Espressif: ESP32 GPIO summary", "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/gpio.html"], ["Espressif: ESP32-DevKitC", "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html"], ["ESP32 datasheet (PDF)", "https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf"]], see: ["compare-boards"] },
{ id: "compare-boards", title: "Uno or ESP32?", cat: "Board", tags: ["choose board", "compare", "uno", "specs", "which board"],
  sum: "The Uno is simple and forgiving. The ESP32 is far faster and has Wi-Fi and Bluetooth, but it's easier to damage. For CAN and data logging, look at the Teensy 4.1 too.",
  syn: [
    ["Voltage", "Uno: 5 V. ESP32: 3.3 V."],
    ["Speed", "Uno: 16 MHz, 8-bit. ESP32: 240 MHz, two 32-bit cores."],
    ["Memory for variables", "Uno: 2 KB. ESP32: 520 KB, about 320 KB of it yours."],
    ["Program space", "Uno: 32 KB. ESP32: usually 4 MB."],
    ["Wireless", "Uno: none. ESP32: Wi-Fi and Bluetooth."],
    ["Analog input", "Uno: 10-bit (0–1023). ESP32: 12-bit (0–4095), but noisier."],
    ["CAN bus", "Uno: needs an MCP2515 board. ESP32: controller built in, needs a transceiver."],
  ],
  gotchas: ["This is the classic Uno R3. The Uno R4 has a different, faster chip, and the R4 WiFi adds wireless.", "Many cheap modules expect 5 V signals. Check before connecting one to an ESP32."],
  docs: [["Arduino Uno R3", "https://docs.arduino.cc/hardware/uno-rev3/"], ["Espressif: ESP32", "https://www.espressif.com/en/products/socs/esp32"]], see: ["pins"] },
{ id: "wifi", title: "Connect to Wi-Fi", cat: "Wireless", tags: ["WiFi.begin", "ssid", "ip address", "reconnect", "network", "internet"], boards: ["esp32"],
  sum: "Join a network, with a limit on how long to wait.",
  syn: [
    ["#include <WiFi.h>", "Comes with the ESP32 core."],
    ["WiFi.begin(ssid, password);", "Start connecting. It reconnects by itself later."],
    ["WiFi.status() == WL_CONNECTED", "Connected?"],
    ["WiFi.localIP()", "The board's address on your network."],
    ["WiFi.RSSI()", "Signal strength. −50 is strong, −80 is weak."],
    ["WiFi.softAP(\"car\", \"password\");", "Make the ESP32 its own network."],
  ],
  code: String.raw`#include <WiFi.h>
#include "secrets.h"   // your file with WIFI_NAME and WIFI_PASSWORD

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);

  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000) {
    delay(250);
    Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("connected, address ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("couldn't connect; check the name and password");
  }
}

void loop() {}`,
  gotchas: ["The original ESP32 only sees 2.4 GHz networks.", "Never publish your password. Keep it in secrets.h and add that file to .gitignore.", "softAP needs a password of at least 8 characters, or none at all.", "University and work networks often need a username too, which takes different code."],
  docs: [["ESP32: Wi-Fi", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/wifi.html"]], see: ["web-server", "http"] },
{ id: "web-server", title: "Show a Web Page", cat: "Wireless", tags: ["WebServer", "browser", "phone", "dashboard", "html", "json"], boards: ["esp32"],
  sum: "The ESP32 can serve a page to any phone or computer on the same network.",
  syn: [
    ["#include <WebServer.h>", "Comes with the ESP32 core."],
    ["WebServer server(80);", "80 is the normal web port."],
    ["server.on(\"/\", showPage);", "Which function answers which address."],
    ["server.send(200, \"text/html\", page);", "Send the answer."],
    ["server.arg(\"speed\")", "Read ?speed=10 from the address."],
    ["server.handleClient();", "Call it on every loop."],
  ],
  code: String.raw`#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);

void showPage() {
  String page = "<meta http-equiv='refresh' content='2'>";   // reload every 2 s
  page += "<h1>Sensor: " + String(analogRead(34)) + "</h1>";
  server.send(200, "text/html", page);
}

void setup() {
  Serial.begin(115200);
  WiFi.softAP("sensor-box", "changeme123");   // its own network
  Serial.println(WiFi.softAPIP());            // open this address
  server.on("/", showPage);
  server.begin();
}

void loop() {
  server.handleClient();
}`,
  gotchas: ["A long delay() in loop() makes the page slow or unreachable.", "Anyone on the network can open the page. Don't let it control anything dangerous without a password.", "A phone may warn that this network has no internet. Tell it to stay connected."],
  docs: [["ESP32: WebServer source and examples", "https://github.com/espressif/arduino-esp32/tree/master/libraries/WebServer"], ["ESP32: Wi-Fi", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/wifi.html"]], see: ["wifi"] },
{ id: "http", title: "Send Data to a Website", cat: "Wireless", tags: ["HTTPClient", "GET", "POST", "json", "api", "https", "certificate"], boards: ["esp32"],
  sum: "Call a web address and read the answer.",
  syn: [
    ["#include <HTTPClient.h>", "Comes with the ESP32 core."],
    ["http.begin(url);", "Choose the address."],
    ["http.useBuiltinCACertBundle();", "Check secure sites against the built-in list. Core 4 needs a choice here."],
    ["http.addHeader(\"Content-Type\", \"application/json\");", "Say what you're sending."],
    ["http.GET()   http.POST(body)", "Send it. 200 means OK; below 0 means no connection."],
    ["http.getString()", "The answer as text."],
  ],
  code: String.raw`#include <WiFi.h>
#include <HTTPClient.h>
#include "secrets.h"

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  configTime(0, 0, "pool.ntp.org");        // secure sites need the right time
  while (time(nullptr) < 1700000000) delay(100);

  HTTPClient http;
  http.useBuiltinCACertBundle();
  http.begin("https://example.com/");
  int status = http.GET();
  Serial.printf("status %d\n", status);
  if (status == 200) Serial.println(http.getString().substring(0, 100));
  http.end();
}

void loop() {}`,
  gotchas: ["Since core 4, secure (https) requests fail unless you give a certificate, use the built-in list, or call setInsecure(). Older examples skip this.", "setInsecure() turns off the check, so anyone in between can read or change the data.", "Without the right time, valid certificates look expired."],
  docs: [["ESP32: what changed in core 4", "https://docs.espressif.com/projects/arduino-esp32/en/latest/migration_guides/3.x_to_4.0.html"], ["HTTPClient source and examples", "https://github.com/espressif/arduino-esp32/tree/master/libraries/HTTPClient"]], see: ["wifi", "clock"] },
{ id: "clock", title: "Get the Time from the Internet", cat: "Wireless", tags: ["NTP", "clock", "date", "timestamp", "time zone", "configTzTime"], boards: ["esp32"],
  sum: "Ask a time server once. The ESP32 keeps counting after that.",
  syn: [
    ["configTzTime(\"CST6CDT,M3.2.0,M11.1.0\", \"pool.ntp.org\");", "US Central time, including daylight saving."],
    ["EST5EDT,M3.2.0,M11.1.0", "US Eastern."],
    ["PST8PDT,M3.2.0,M11.1.0", "US Pacific."],
    ["getLocalTime(&now)", "Fills in the date and time; false if it isn't set yet."],
    ["Serial.println(&now, \"%F %T\");", "2026-12-23 09:30:00"],
  ],
  code: String.raw`#include <WiFi.h>
#include "secrets.h"

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  configTzTime("CST6CDT,M3.2.0,M11.1.0", "pool.ntp.org");
}

void loop() {
  struct tm now;
  if (getLocalTime(&now)) Serial.println(&now, "%F %T");
  delay(1000);
}`,
  gotchas: ["The clock is lost when power goes off. With no network, use a clock module such as the DS3231."],
  docs: [["Espressif: system time", "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/system_time.html"]], see: ["wifi"] },
{ id: "esp-now", title: "ESP-NOW: Board to Board", cat: "Wireless", tags: ["esp-now", "peer", "telemetry", "wireless", "no router", "broadcast"], boards: ["esp32"],
  sum: "Send small messages straight from one ESP32 to others, with no router.",
  syn: [
    ["#include <esp_now.h>", "Comes with the ESP32 core."],
    ["WiFi.mode(WIFI_STA);", "Turn the radio on without joining a network."],
    ["esp_now_init()", "Start. Returns ESP_OK."],
    ["esp_now_add_peer(&peer);", "Who you'll send to."],
    ["esp_now_send(address, data, length);", "Send up to 250 bytes."],
    ["esp_now_register_recv_cb(onReceive);", "The function to call when something arrives."],
    ["WiFi.macAddress()", "This board's address."],
  ],
  code: String.raw`#include <WiFi.h>
#include <esp_now.h>

struct Reading { uint32_t time; float speed; };   // the same on both boards
uint8_t everyone[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int length) {
  Reading r;
  if (length != sizeof(r)) return;
  memcpy(&r, data, sizeof(r));
  Serial.printf("%lu ms: %.1f\n", (unsigned long)r.time, r.speed);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  if (esp_now_init() != ESP_OK) { Serial.println("ESP-NOW failed"); return; }
  esp_now_register_recv_cb(onReceive);
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, everyone, 6);
  esp_now_add_peer(&peer);
}

void loop() {
  Reading r = {millis(), 42.5};
  esp_now_send(everyone, (uint8_t *)&r, sizeof(r));
  delay(100);
}`,
  gotchas: ["Messages to everyone aren't confirmed, so some will be lost. Send to one board's address if you need to know it arrived.", "All boards must be on the same Wi-Fi channel. If one also joins a router, the others must use that router's channel.", "Nothing here is encrypted. Don't use it alone for steering, brakes or a kill switch."],
  docs: [["ESP32: ESP-NOW", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/espnow.html"], ["Espressif: ESP-NOW reference", "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/network/esp_now.html"]], see: ["wifi"] },
{ id: "deep-sleep", title: "Deep Sleep", cat: "Power & tasks", tags: ["battery", "low power", "wake", "RTC_DATA_ATTR", "sleep"], boards: ["esp32"],
  sum: "Turn almost everything off and wake up later. The sketch starts again from setup().",
  syn: [
    ["esp_sleep_enable_timer_wakeup(60 * 1000000ULL);", "Wake after 60 seconds. The number is in microseconds."],
    ["esp_sleep_enable_ext0_wakeup(GPIO_NUM_33, 0);", "Wake when pin 33 goes LOW."],
    ["esp_deep_sleep_start();", "Go to sleep now. Nothing after this line runs."],
    ["RTC_DATA_ATTR int count = 0;", "A variable that survives deep sleep."],
    ["esp_sleep_get_wakeup_cause()", "Why it woke up."],
  ],
  code: String.raw`RTC_DATA_ATTR int wakes = 0;   // kept during deep sleep

void setup() {
  Serial.begin(115200);
  wakes = wakes + 1;
  Serial.printf("awake, time number %d\n", wakes);

  // ...read a sensor and send it here...

  Serial.println("sleeping for 1 second");
  Serial.flush();              // finish printing first
  esp_sleep_enable_timer_wakeup(1 * 1000000ULL);
  esp_deep_sleep_start();
}

void loop() {}                 // never reached`,
  gotchas: ["The chip uses about 10 µA asleep, but a dev board's power light and voltage regulator use much more. For long battery life, choose a board made for it.", "Only some pins can wake the ESP32: 0, 2, 4, 12–15, 25–27 and 32–39.", "To upload while it keeps sleeping, hold BOOT, press EN, then let go."],
  docs: [["ESP32: deep sleep", "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/deepsleep.html"], ["Espressif: sleep modes", "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/sleep_modes.html"]] },
{ id: "tasks", title: "Two Jobs at Once (Tasks)", cat: "Power & tasks", tags: ["FreeRTOS", "xTaskCreatePinnedToCore", "core", "queue", "thread", "multitasking", "watchdog"], boards: ["esp32"], sim: { seconds: 3, lines: 4 },
  sum: "The ESP32 runs FreeRTOS, which lets separate functions take turns or run on different cores. Pass data between them with a queue.",
  syn: [
    ["xTaskCreatePinnedToCore(fn, \"name\", 4096, NULL, 1, NULL, 0);", "Start fn on core 0 with 4 KB of memory, priority 1."],
    ["vTaskDelay(pdMS_TO_TICKS(100));", "Wait 100 ms and let others run."],
    ["xQueueCreate(10, sizeof(int))", "A line of up to 10 numbers."],
    ["xQueueSend(q, &x, 0)", "Add one; don't wait if it's full."],
    ["xQueueReceive(q, &x, portMAX_DELAY)", "Take one, waiting as long as needed."],
  ],
  code: String.raw`QueueHandle_t readings;

void sample(void *) {                 // runs on core 0
  int n = 0;
  for (;;) {
    n = n + 10;
    xQueueSend(readings, &n, 0);
    vTaskDelay(pdMS_TO_TICKS(500));
  }
}

void setup() {
  Serial.begin(115200);
  readings = xQueueCreate(10, sizeof(int));
  xTaskCreatePinnedToCore(sample, "sample", 4096, NULL, 1, NULL, 0);
}

void loop() {                         // runs on core 1
  int value;
  if (xQueueReceive(readings, &value, portMAX_DELAY)) {
    Serial.printf("got %d\n", value);
  }
}`,
  gotchas: ["A task must never return, and must wait somewhere in its loop, or the board restarts.", "Two tasks changing the same variable will corrupt it sooner or later. Use a queue.", "\"Stack canary watchpoint triggered\" means the task needs more than the memory you gave it."],
  docs: [["Espressif: FreeRTOS", "https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/system/freertos.html"]] });
