// Every guide. The id is also its folder name. "group" is its section on the home page.
window.GUIDES = [
  { id: "basics", name: "Arduino Code", glyph: "{ }", group: "Microcontrollers", desc: "Pins, serial, timing, memory" },
  { id: "esp32", name: "ESP32", glyph: "esp", group: "Microcontrollers", desc: "Safe pins, Wi-Fi, sleep, tasks" },
  { id: "teensy", name: "Teensy 4.1", glyph: "T4", group: "Microcontrollers", desc: "CAN, SD card logging, exact timing" },
  { id: "fpga", name: "FPGA & Verilog", glyph: "hdl", group: "FPGAs", desc: "Logic, clocks, state machines, testbenches" },
  { id: "buses", name: "I2C, SPI, Serial & CAN", glyph: "⇄", group: "Connecting things", desc: "Talk to sensors and other boards" },
  { id: "wiring", name: "Wiring & Parts", glyph: "Ω", group: "Connecting things", desc: "Power, LEDs, buttons, motors, servos" },
  { id: "ides", name: "IDEs & Tools", glyph: "▶", group: "Connecting things", desc: "What to install, and when uploads fail" },
];
window.SITE_INFO = {
  name: "meh.Embedded", logo: "brand/meh-embedded-lockup-dark.svg", width: 214,
  question: "What are you building", example: "Try: read button   esp32 safe pins   can termination   state machine",
  links: [["Search", "index.html"], ["Arduino course", "course/index.html"], ["FPGA course", "fpga-course/index.html"], ["meh.Reference ↗", "../mehReference/index.html"]],
  tiles: [["New here? Take a course", [
    ["1", "Arduino & ESP32", "8 lessons, with or without a board", "course/index.html"],
    ["2", "FPGA & Verilog", "6 lessons, no board needed", "fpga-course/index.html"],
  ]]],
  same: ["led light blink", "motor pump fan solenoid", "wifi wireless network", "knob potentiometer dial", "voltage volts", "upload flash program", "sleep battery low-power", "twai can canbus", "button switch", "verilog systemverilog hdl", "log logger logging record", "save store persist remember"],
};
