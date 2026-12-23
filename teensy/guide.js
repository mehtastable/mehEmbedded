window.GUIDE = {
  id: "teensy", name: "Teensy 4.1", lang: "arduino",
  intro: "A very fast board you program like an Arduino. Three CAN ports and a built-in SD card slot make it a good data logger.",
  groups: [
    { name: "Board", categories: ["Board"] },
    { name: "Logging & CAN", categories: ["Logging & CAN"] },
    { name: "Timing", categories: ["Timing"] },
  ],
  picks: [
    ["Log a vehicle's CAN bus", "Teensy 4.1", "teensy-can", "CAN controllers and an SD slot are on the board."],
    ["Live data over Wi-Fi", "ESP32", "teensy-board", "The Teensy has no wireless."],
    ["Read sensors at an exact rate", "IntervalTimer", "teensy-timing", "Doesn't depend on what loop() is doing."],
    ["Write quickly to a card", "SD with BUILTIN_SDCARD", "teensy-sd", "Uses the slot's fast connection."],
  ],
  footnote: "Written for the Teensy 4.1. Every example was compiled with PJRC's Teensy 4 core and libraries; none were run on a board or in a simulator.",
};
window.ENTRIES = [];
