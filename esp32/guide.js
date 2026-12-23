window.GUIDE = {
  id: "esp32", name: "ESP32", lang: "arduino",
  intro: "Pins, Wi-Fi, low power and running jobs side by side on the original ESP32 (ESP32-WROOM-32 boards).",
  groups: [
    { name: "Board", categories: ["Board"] },
    { name: "Wireless", categories: ["Wireless"] },
    { name: "Power & tasks", categories: ["Power & tasks"] },
  ],
  picks: [
    ["Show readings on a phone", "A web page from the ESP32", "web-server", "Any browser works; no app needed."],
    ["Send data between two ESP32s", "ESP-NOW", "esp-now", "No router needed, and little delay."],
    ["Send data to the internet", "HTTPClient", "http", "Works with most online services."],
    ["Run for months on a battery", "Deep sleep", "deep-sleep", "Almost everything is off in between."],
    ["Keep sampling while Wi-Fi is busy", "A second task", "tasks", "The two jobs don't wait for each other."],
  ],
  footnote: "Written for the Arduino-ESP32 core 4.0.0 and the original ESP32. Other models (S2, S3, C3, C6) have different pins. Every example was compiled. The Wi-Fi and deep sleep ones can't be simulated here, so they weren't run.",
};
window.ENTRIES = [];
