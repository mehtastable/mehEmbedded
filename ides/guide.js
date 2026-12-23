window.GUIDE = {
  id: "ides", name: "IDEs & Tools", lang: "bash",
  intro: "What to write your code in, for each kind of board, and what to do when an upload fails.",
  groups: [
    { name: "Choose", categories: ["Choose"] },
    { name: "Microcontrollers", categories: ["Microcontrollers"] },
    { name: "FPGAs", categories: ["FPGAs"] },
    { name: "Fix problems", categories: ["Fix problems"] },
  ],
  picks: [
    ["Your first Arduino or ESP32 project", "Arduino IDE", "arduino-ide", "One download, and almost every tutorial uses it."],
    ["A bigger project, or work with a team", "PlatformIO in VS Code", "platformio", "Settings and library versions are saved with the code."],
    ["No board yet", "Wokwi", "wokwi", "Runs Arduino and ESP32 code in the browser."],
    ["ESP32 features Arduino doesn't cover", "ESP-IDF", "esp-idf", "Espressif's own tools."],
    ["Learn Verilog on any computer", "Icarus Verilog + GTKWave", "fpga-sim", "Free, small, and works on a Mac."],
    ["Program an AMD (Xilinx) FPGA", "Vivado", "vivado", "The only complete official choice. Windows or Linux."],
  ],
  footnote: "Checked in December 2026. Licenses and versions change, so follow the links before you install.",
};
window.ENTRIES = [];
